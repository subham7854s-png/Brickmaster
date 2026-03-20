import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const KachiContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useKachi = () => useContext(KachiContext);

export const KachiProvider = ({ children }) => {
    const [kachiLogs, setKachiLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('kachi_logs').select('*').order('date', { ascending: false });
        if (!error) setKachiLogs(data || []);
        setLoading(false);
    };

    const addLog = async (log) => {
        const { error } = await supabase.from('kachi_logs').insert([log]);
        if (error) console.error('Error adding kachi log:', error);
    };

    useEffect(() => {
        // eslint-disable-next-line
        fetchLogs();
        const channel = supabase.channel('kachi_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'kachi_logs' }, (payload) => {
                if (payload.eventType === 'INSERT') setKachiLogs(prev => [payload.new, ...prev]);
            })
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, []);

    return (
        <KachiContext.Provider value={{ kachiLogs, loading, addLog }}>
            {children}
        </KachiContext.Provider>
    );
};
