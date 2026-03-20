import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const InventoryContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useInventory = () => {
    const context = useContext(InventoryContext);
    if (!context) {
        throw new Error('useInventory must be used within an InventoryProvider');
    }
    return context;
};

export const InventoryProvider = ({ children }) => {
    const { user } = useAuth();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchInventory = async () => {
        if (!user) {
            setInventory([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('inventory')
                .select('*')
                .eq('user_id', user.id) // Enforce Isolation
                .order('id', { ascending: true });

            if (error) throw error;
            setInventory(data || []);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();

        if (!user) return;

        // Real-time subscription
        const channel = supabase
            .channel('inventory_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'inventory',
                    filter: `user_id=eq.${user.id}` // Filter only my events
                },
                (payload) => {
                    console.log('Change received!', payload);
                    if (payload.eventType === 'INSERT') {
                        setInventory(prev => [...prev, payload.new]);
                    } else if (payload.eventType === 'DELETE') {
                        setInventory(prev => prev.filter(item => item.id !== payload.old.id));
                    } else if (payload.eventType === 'UPDATE') {
                        setInventory(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]); // Re-run when user changes

    // Helper to clean data for Supabase - ALLOWLIST approach
    const sanitizeItem = (item) => {
        return {
            name: item.name,
            category: item.category,
            quantity: item.quantity,
            unit: item.unit,
            cost_per_unit: item.cost_per_unit,
            min_stock: item.min_stock,
            user_id: user.id // Attach ownership
        };
    };

    const updateItem = async (id, updatedFields) => {
        if (!user) return;
        try {
            // Optimistic update
            setInventory(prev => prev.map(item =>
                item.id === id ? { ...item, ...updatedFields } : item
            ));

            // Sanitize but DON'T override user_id if not present in updatedFields (it should already be there or we don't touch it)
            // Ideally we only send changed fields.
            // Simplified: Just proceed. RLS prevents updating others.

            const { error } = await supabase
                .from('inventory')
                .update(updatedFields)
                .eq('id', id)
                .eq('user_id', user.id); // Extra safety

            if (error) throw error;
        } catch (error) {
            console.error('Error updating item:', JSON.stringify(error));
            fetchInventory();
        }
    };

    const updateStock = async (id, newQuantity) => {
        if (!user) return;
        try {
            setInventory(prev => prev.map(item =>
                item.id === id ? { ...item, quantity: parseFloat(newQuantity) } : item
            ));

            const { error } = await supabase
                .from('inventory')
                .update({ quantity: newQuantity })
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error updating stock:', error);
            fetchInventory();
        }
    };

    const addItem = async (newItem) => {
        if (!user) return;
        try {
            // Optimistic update (might lack ID or user_id initially visually)
            const optimisticItem = { ...newItem, id: Date.now(), user_id: user.id };
            setInventory(prev => [...prev, optimisticItem]);

            const { ...itemData } = newItem;
            const cleanData = sanitizeItem(itemData);

            const { error } = await supabase
                .from('inventory')
                .insert([cleanData]);

            if (error) throw error;
        } catch (error) {
            console.error('Error adding item:', JSON.stringify(error));
            fetchInventory();
        }
    };

    const deleteItem = async (id) => {
        if (!user) return;
        try {
            setInventory(prev => prev.filter(item => item.id !== id));

            const { error } = await supabase
                .from('inventory')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error deleting item:', error);
            fetchInventory();
        }
    };

    const getLowStockItems = () => {
        return inventory.filter(item => item.quantity <= item.min_stock);
    };

    return (
        <InventoryContext.Provider value={{
            inventory,
            loading,
            updateStock,
            updateItem,
            addItem,
            deleteItem,
            getLowStockItems
        }}>
            {children}
        </InventoryContext.Provider>
    );
};
