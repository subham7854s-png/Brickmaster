import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const FireManContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useFireMan = () => useContext(FireManContext);

export const FireManProvider = ({ children }) => {
    const [fireManLogs, setFireManLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLogs = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('fireman_logs').select('*').order('date', { ascending: false });
        if (!error) setFireManLogs(data || []);
        setLoading(false);
    };

    const addLog = async (log) => {
        const { error } = await supabase.from('fireman_logs').insert([log]);
        if (error) console.error('Error adding fireman log:', error);
    };

    useEffect(() => {
        // eslint-disable-next-line
        fetchLogs();
        const channel = supabase.channel('fireman_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'fireman_logs' }, (payload) => {
                if (payload.eventType === 'INSERT') setFireManLogs(prev => [payload.new, ...prev]);
            })
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, []);

    return (
        <FireManContext.Provider value={{ fireManLogs, loading, addLog }}>
            {children}
        </FireManContext.Provider>
    );
};
