import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const PathaiContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const usePathai = () => useContext(PathaiContext);

export const PathaiProvider = ({ children }) => {
    const [pathaiLogs, setPathaiLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            const { data, error } = await supabase
                .from('pathai_logs')
                .select('*')
                .order('date', { ascending: false })
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPathaiLogs(data || []);
        } catch (error) {
            console.error('Error fetching pathai logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const addPathaiLog = async (log) => {
        try {
            const { error } = await supabase
                .from('pathai_logs')
                .insert([log]);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error adding pathai log:', error);
            return { success: false, error };
        }
    };

    useEffect(() => {
        fetchLogs();

        const channel = supabase
            .channel('pathai_changes')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'pathai_logs' },
                () => {
                    fetchLogs();
                })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <PathaiContext.Provider value={{ pathaiLogs, loading, addPathaiLog }}>
            {children}
        </PathaiContext.Provider>
    );
};
