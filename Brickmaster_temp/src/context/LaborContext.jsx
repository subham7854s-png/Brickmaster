import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './AuthContext';

const LaborContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useLabor = () => {
    return useContext(LaborContext);
};

export const LaborProvider = ({ children }) => {
    const { user } = useAuth();
    const [laborers, setLaborers] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLaborers = async () => {
        if (!user) {
            setLaborers([]);
            return;
        }
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('laborers')
                .select('*')
                .eq('user_id', user.id)
                .order('name', { ascending: true });

            if (error) throw error;
            setLaborers(data || []);
        } catch (error) {
            console.error('Error fetching laborers:', error);
        }
    };

    const fetchAttendance = async () => {
        if (!user) {
            setAttendance([]);
            return;
        }
        try {
            // Fetch attendance for the last 30 days to keep it light
            const { data, error } = await supabase
                .from('attendance')
                .select('*')
                .eq('user_id', user.id)
                .order('date', { ascending: false });

            if (error) throw error;
            setAttendance(data || []);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLaborers();
        fetchAttendance();

        if (!user) return;

        const laborersChannel = supabase
            .channel('laborers_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'laborers',
                    filter: `user_id=eq.${user.id}`
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') setLaborers(prev => [...prev, payload.new]);
                    else if (payload.eventType === 'UPDATE') setLaborers(prev => prev.map(l => l.id === payload.new.id ? payload.new : l));
                    else if (payload.eventType === 'DELETE') setLaborers(prev => prev.filter(l => l.id !== payload.old.id));
                }
            )
            .subscribe();

        const attendanceChannel = supabase
            .channel('attendance_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'attendance',
                    filter: `user_id=eq.${user.id}`
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setAttendance(prev => [payload.new, ...prev]);
                    } else if (payload.eventType === 'UPDATE') {
                        setAttendance(prev => prev.map(item => item.id === payload.new.id ? payload.new : item));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(laborersChannel);
            supabase.removeChannel(attendanceChannel);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const markAttendance = async (laborerId, status, date = new Date().toISOString().split('T')[0]) => {
        if (!user) return;
        try {
            // Find laborer to calculate wage
            const laborer = laborers.find(l => l.id === laborerId);
            let wage = 0;

            if (laborer) {
                if (status === 'Present') wage = laborer.daily_wage;
                if (status === 'Half Day') wage = laborer.daily_wage / 2;
            }

            // Check if record exists for this date
            const existingRecord = attendance.find(a => a.laborer_id === laborerId && a.date === date);

            if (existingRecord) {
                const { error } = await supabase
                    .from('attendance')
                    .update({ status, wage_calculated: wage })
                    .eq('id', existingRecord.id)
                    .eq('user_id', user.id);
                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('attendance')
                    .insert([{
                        laborer_id: laborerId,
                        date,
                        status,
                        wage_calculated: wage,
                        user_id: user.id
                    }]);
                if (error) throw error;
            }

        } catch (error) {
            console.error('Error marking attendance:', error);
        }
    };

    const addLaborer = async (newLaborer) => {
        if (!user) return;
        try {
            const { error } = await supabase.from('laborers').insert([{ ...newLaborer, user_id: user.id }]);
            if (error) throw error;
        } catch (error) {
            console.error('Error adding laborer:', error);
        }
    };

    const updateLaborer = async (id, updatedFields) => {
        if (!user) return;
        try {
            const { error } = await supabase
                .from('laborers')
                .update(updatedFields)
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;

            // Manual state update for immediate feedback if realtime lag exists
            setLaborers(prev => prev.map(l => l.id === id ? { ...l, ...updatedFields } : l));
        } catch (error) {
            console.error('Error updating laborer:', error);
        }
    };

    const deleteLaborer = async (id) => {
        if (!user) return;
        try {
            // Soft Delete: Mark as inactive instead of removing
            const { error } = await supabase
                .from('laborers')
                .update({ is_active: false })
                .eq('id', id)
                .eq('user_id', user.id);

            if (error) throw error;

            // Manual state update
            setLaborers(prev => prev.map(l => l.id === id ? { ...l, is_active: false } : l));
        } catch (error) {
            console.error('Error deleting laborer:', error);
        }
    };

    return (
        <LaborContext.Provider value={{ laborers, attendance, loading, markAttendance, addLaborer, updateLaborer, deleteLaborer }}>
            {children}
        </LaborContext.Provider>
    );
};
