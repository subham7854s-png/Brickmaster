import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                // Get initial session
                const { data: { session }, error } = await supabase.auth.getSession();
                if (error) {
                    console.error('[AuthContext] Error getting initial session:', error.message);
                } else {
                    console.log('[AuthContext] Initial session:', session ? 'User exists' : 'No user');
                    setUser(session?.user ?? null);
                }
            } catch (err) {
                console.error('[AuthContext] Unexpected error during init:', err);
            } finally {
                setLoading(false);
            }
        };

        initAuth();

        // Listen for changes on auth state (logged in, signed out, etc.)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('[AuthContext] Auth State Change Event:', event);
            setUser(session?.user ?? null);
            setLoading(false);
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const signIn = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
        return data;
    };

    const signUp = async (email, password, metadata = {}) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: metadata,
            }
        });
        if (error) throw error;
        return data;
    };

    const signInWithGoogle = async () => {
        try {
            console.log('[AuthContext] signInWithGoogle: window.location.origin =', window.location.origin);

            // Ensure trailing slash for Supabase redirect white-listing
            const redirectTo = window.location.origin.endsWith('/')
                ? window.location.origin
                : `${window.location.origin}/`;

            const { data, error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectTo,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'select_account',
                    }
                }
            });

            if (error) {
                console.error('[AuthContext] Google Sign-In Call Error:', error);
                throw error;
            }
            return data;
        } catch (err) {
            console.error('[AuthContext] Unexpected Google Sign-In Error:', err);
            throw err;
        }
    };

    // Expose for easier debugging in the field
    useEffect(() => {
        window.__AUTH_DEBUG__ = {
            supabase,
            user,
            loading,
            loginWithGoogle: signInWithGoogle
        };
    }, [user, loading]);

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    };

    const value = {
        user,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
