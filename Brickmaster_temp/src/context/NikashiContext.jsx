import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const NikashiContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useNikashi = () => useContext(NikashiContext);

export const NikashiProvider = ({ children }) => {
    const [nikashiLogs, setNikashiLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('nikashi_logs').select('*').order('date', { ascending: false });
        if (!error) setNikashiLogs(data || []);
        setLoading(false);
    };

    const addLog = async (log) => {
        const { error } = await supabase.from('nikashi_logs').insert([log]);
        if (error) console.error('Error adding nikashi log:', error);
    };

    useEffect(() => {
        // eslint-disable-next-line
        fetchLogs();
        const channel = supabase.channel('nikashi_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'nikashi_logs' }, (payload) => {
                if (payload.eventType === 'INSERT') setNikashiLogs(prev => [payload.new, ...prev]);
            })
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, []);

    return (
        <NikashiContext.Provider value={{ nikashiLogs, loading, addLog }}>
            {children}
        </NikashiContext.Provider>
    );
};
