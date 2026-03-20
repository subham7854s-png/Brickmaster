import React, { createContext, useContext, useState } from 'react';

const GlobalDateContext = createContext();

export const GlobalDateProvider = ({ children }) => {
    // Default to today
    const today = new Date().toISOString().split('T')[0];
    const [globalDate, setGlobalDate] = useState(today);

    return (
        <GlobalDateContext.Provider value={{ globalDate, setGlobalDate }}>
            {children}
        </GlobalDateContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useGlobalDate = () => useContext(GlobalDateContext);
