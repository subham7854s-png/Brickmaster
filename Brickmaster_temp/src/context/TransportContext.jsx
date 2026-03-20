import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const TransportContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useTransport = () => useContext(TransportContext);

export const TransportProvider = ({ children }) => {
    const { user } = useAuth();
    const [transportLogs, setTransportLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        if (!user) {
            setTransportLogs([]);
            return;
        }
        try {
            const { data, error } = await supabase
                .from('gaadi_logs')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: false })
                .order('created_at', { ascending: false });

            if (error) throw error;
            setTransportLogs(data || []);
        } catch (error) {
            console.error('Error fetching transport logs:', error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to clean data for Supabase
    const sanitizeLog = (log) => {
        return {
            date: log.date,
            laborer_name: log.laborer_name,
            quantity: log.quantity,
            trip_count: log.trip_count,
            notes: log.notes,
            user_id: user.id
            // Exclude 'bricks_per_trip' as it's a UI-only calculation field for now
        };
    };

    const addTransportLog = async (log) => {
        if (!user) return { success: false, error: 'User not authenticated' };
        try {
            const cleanLog = sanitizeLog(log);
            const { error } = await supabase
                .from('gaadi_logs')
                .insert([cleanLog]);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error adding transport log:', JSON.stringify(error));
            return { success: false, error };
        }
    };

    useEffect(() => {
        fetchLogs();

        if (!user) return;

        const channel = supabase
            .channel('gaadi_changes')
            .on('postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'gaadi_logs',
                    filter: `user_id=eq.${user.id}`
                },
                () => {
                    fetchLogs();
                })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    return (
        <TransportContext.Provider value={{ transportLogs, loading, addTransportLog }}>
            {children}
        </TransportContext.Provider>
    );
};
