import React, { useState } from 'react';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Production from './pages/Production';
import Sales from './pages/Sales';
import Labor from './pages/Labor';
import Purchase from './pages/Purchase';
import Works from './pages/Works';
import Login from './pages/Login';
import Transport from './pages/Transport';
import { InventoryProvider } from './context/InventoryContext';
import { ProductionProvider } from './context/ProductionContext';
import { SalesProvider } from './context/SalesContext';
import { LaborProvider } from './context/LaborContext';
import { PurchaseProvider } from './context/PurchaseContext';
import { TransportProvider } from './context/TransportContext';
import { GlobalDateProvider } from './context/GlobalDateContext';
import { AuthProvider, useAuth } from './context/AuthContext';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  React.useEffect(() => {
    console.log('BrickMaster App Version: v1.1.9');

    // Canonical Redirect: Force all aliases (teal, etc.) to the permanent prod domain
    // This solves the user's caching/confusion issues by unifying everything on one URL.
    const hostname = window.location.hostname;
    if (hostname === 'brickmaster-teal.vercel.app' || hostname === 'brickmaster-cz4m.vercel.app') {
      window.location.replace('https://brickmaster-prod.vercel.app' + window.location.pathname + window.location.search + window.location.hash);
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF6B6B]"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'inventory': return <Inventory />;
      case 'production': return <Production />;
      case 'sales': return <Sales />;
      case 'labor': return <Labor />;
      case 'purchase': return <Purchase />;
      case 'transport': return <Transport />;
      case 'works': return <Works />;
      default: return <Dashboard />;
    }
  };

  return (
    <GlobalDateProvider>
      <InventoryProvider>
        <ProductionProvider>
          <SalesProvider>
            <LaborProvider>
              <PurchaseProvider>
                <TransportProvider>
                  <MainLayout activeTab={activeTab} onTabChange={setActiveTab}>
                    {renderContent()}
                  </MainLayout>
                </TransportProvider>
              </PurchaseProvider>
            </LaborProvider>
          </SalesProvider>
        </ProductionProvider>
      </InventoryProvider>
    </GlobalDateProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
