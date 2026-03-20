import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const PurchaseContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const usePurchase = () => useContext(PurchaseContext);

export const PurchaseProvider = ({ children }) => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const fetchPurchases = async () => {
        if (!user) return;
        try {
            const { data, error } = await supabase
                .from('purchases')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPurchases(data || []);
        } catch (error) {
            console.error('Error fetching purchases:', error);
        } finally {
            setLoading(false);
        }
    };

    const addPurchase = async (newPurchase) => {
        if (!user) return { success: false, error: 'User not authenticated' };
        try {
            const { error } = await supabase
                .from('purchases')
                .insert([{ ...newPurchase, user_id: user.id }])
                .select();

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error adding purchase:', error);
            return { success: false, error };
        }
    };

    useEffect(() => {
        if (user) {
            fetchPurchases();

            const channel = supabase
                .channel('purchases_changes')
                .on('postgres_changes',
                    {
                        event: '*',
                        schema: 'public',
                        table: 'purchases',
                        filter: `user_id=eq.${user.id}`
                    },
                    () => {
                        fetchPurchases();
                    })
                .subscribe();

            return () => {
                supabase.removeChannel(channel);
            };
        } else {
            setPurchases([]);
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    return (
        <PurchaseContext.Provider value={{ purchases, loading, addPurchase }}>
            {children}
        </PurchaseContext.Provider>
    );
};
