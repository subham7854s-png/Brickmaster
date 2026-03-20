import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const ProductionContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useProduction = () => {
    return useContext(ProductionContext);
};

export const ProductionProvider = ({ children }) => {
    const { user } = useAuth();
    const [productionLogs, setProductionLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        if (!user) {
            setProductionLogs([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('production_logs')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: false });

            if (error) throw error;
            setProductionLogs(data || []);
        } catch (error) {
            console.error('Error fetching production logs:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();

        if (!user) return;

        const channel = supabase
            .channel('production_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'production_logs',
                    filter: `user_id=eq.${user.id}`
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setProductionLogs(prev => [payload.new, ...prev]);
                    } else if (payload.eventType === 'DELETE') {
                        setProductionLogs(prev => prev.filter(item => item.id !== payload.old.id));
                    } else if (payload.eventType === 'UPDATE') {
                        setProductionLogs(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const addLog = async (logData) => {
        if (!user) return { success: false, error: 'User not authenticated' };

        try {
            // Sanitize logData to remove brick_type if present
            // eslint-disable-next-line no-unused-vars
            const { brick_type, ...cleanLogData } = logData;

            // Optimistic update
            const optimisticLog = { ...cleanLogData, id: Date.now(), user_id: user.id };
            setProductionLogs(prev => [optimisticLog, ...prev]);

            const { data, error } = await supabase
                .from('production_logs')
                .insert([{ ...cleanLogData, user_id: user.id }])
                .select()
                .single();

            if (error) throw error;

            // Reconcile
            setProductionLogs(prev => prev.map(item => item.id === optimisticLog.id ? data : item));
            return { success: true };
        } catch (error) {
            console.error('Error adding log:', error);
            fetchLogs(); // Revert
            return { success: false, error };
        }
    };

    const deleteLog = async (id) => {
        if (!user) return;
        try {
            setProductionLogs(prev => prev.filter(item => item.id !== id));
            const { error } = await supabase
                .from('production_logs')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;
        } catch (error) {
            console.error('Error deleting log:', error);
            fetchLogs();
        }
    };

    // Aggregation Helpers
    const getLogsByStage = (stage) => productionLogs.filter(log => log.stage === stage);

    return (
        <ProductionContext.Provider value={{
            productionLogs,
            loading,
            addLog,
            deleteLog,
            getLogsByStage
        }}>
            {children}
        </ProductionContext.Provider>
    );
};
