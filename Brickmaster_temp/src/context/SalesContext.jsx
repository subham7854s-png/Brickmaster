import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const SalesContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useSales = () => {
    return useContext(SalesContext);
};

export const SalesProvider = ({ children }) => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        if (!user) {
            setOrders([]);
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('sales')
                .select('*')
                .eq('user_id', user.id) // Filter by User
                .order('created_at', { ascending: false });

            if (error) throw error;
            setOrders(data || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        if (!user) return;

        const channel = supabase
            .channel('sales_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'sales',
                    filter: `user_id=eq.${user.id}` // Filter events
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setOrders(prev => {
                            // Prevent duplicate if already exists (e.g., from addOrder completion)
                            if (prev.some(o => o.id === payload.new.id)) return prev;
                            return [payload.new, ...prev];
                        });
                    } else if (payload.eventType === 'DELETE') {
                        setOrders(prev => prev.filter(item => item.id !== payload.old.id));
                    } else if (payload.eventType === 'UPDATE') {
                        setOrders(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]); // Run on user change

    // Helper to clean data for Supabase
    const sanitizeSale = (sale) => {
        return {
            customer_name: sale.customer_name,
            address: sale.address,
            order_date: sale.order_date,
            total_amount: sale.total_amount,
            items: sale.items,
            status: sale.status || 'Pending',
            user_id: user.id // Attach Owner
        };
    };

    const addOrder = async (order) => {
        if (!user) return { success: false, error: 'User not logged in' };

        const tempId = Date.now();
        try {
            // Optimistic update
            const optimisticOrder = { ...order, id: tempId, status: 'Pending', user_id: user.id };
            setOrders(prev => [optimisticOrder, ...prev]);

            const cleanOrder = sanitizeSale(order);
            const { data, error } = await supabase
                .from('sales')
                .insert([cleanOrder])
                .select()
                .single();

            if (error) throw error;

            // Reconcile state
            if (data) {
                setOrders(prev => {
                    // Check if the confirmed item was already added by subscription
                    const alreadyExists = prev.some(o => o.id === data.id);
                    if (alreadyExists) {
                        // Just remove the optimistic one
                        return prev.filter(o => o.id !== tempId);
                    } else {
                        // Replace optimistic with real
                        return prev.map(o => o.id === tempId ? data : o);
                    }
                });
            }
            return { success: true };
        } catch (error) {
            console.error('Error adding order:', error);
            // Revert optimistic update on error
            setOrders(prev => prev.filter(o => o.id !== tempId));
            return { success: false, error };
        }
    };

    const updateOrderStatus = async (id, status) => {
        if (!user) return;
        try {
            const { error } = await supabase
                .from('sales')
                .update({ status })
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating order status:', error);
        }
    };

    const updateSale = async (id, updatedFields) => {
        if (!user) return;
        try {
            // Optimistic update
            setOrders(prev => prev.map(item =>
                item.id === id ? { ...item, ...updatedFields } : item
            ));

            // Only update fields allowed. For simplify, assuming sanitize handles it or we pass specific fields.
            // Sales usually just update Status, but if full update:
            // const cleanData = sanitizeSale(updatedFields); // Might overwrite other fields if not careful

            const { error } = await supabase
                .from('sales')
                .update(updatedFields)
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating sale:', JSON.stringify(error));
            fetchOrders(); // Revert
        }
    };

    const deleteSale = async (id) => {
        if (!user) return;
        try {
            // Optimistic delete
            setOrders(prev => prev.filter(item => item.id !== id));

            const { error } = await supabase
                .from('sales')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error deleting sale:', error);
            fetchOrders(); // Revert
        }
    };

    return (
        <SalesContext.Provider value={{ orders, loading, addOrder, updateOrderStatus, updateSale, deleteSale }}>
            {children}
        </SalesContext.Provider>
    );
};
