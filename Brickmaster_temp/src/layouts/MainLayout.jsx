import React, { useState } from 'react';
import { useGlobalDate } from '../context/GlobalDateContext';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Package,
    Factory,
    ShoppingCart,
    Users,
    Wallet,
    HardHat,
    Menu,
    X,
    LogOut
} from 'lucide-react';

const MainLayout = ({ children, activeTab, onTabChange }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const { globalDate, setGlobalDate } = useGlobalDate();
    const { user, signOut } = useAuth();

    const handleLogout = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const navItems = [
        { label: 'Dashboard', icon: LayoutDashboard, id: 'dashboard' },
        { label: 'Inventory', icon: Package, id: 'inventory' },

        { label: 'Sales', icon: ShoppingCart, id: 'sales' },
        { label: 'Labor', icon: Users, id: 'labor' },
        { label: 'Purchases', icon: Wallet, id: 'purchase' },
        { label: 'Works', icon: HardHat, id: 'works' },
    ];

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:static lg:inset-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
            >
                <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100">
                    <div className="flex flex-col">
                        <span className="text-2xl font-bold text-orange-600">BrickMaster</span>
                        <span className="text-[10px] text-gray-400 font-mono">v1.1.9</span>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="p-4 space-y-1">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                onTabChange(item.id);
                                setIsSidebarOpen(false);
                            }}
                            className={`
                flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${activeTab === item.id
                                    ? 'bg-orange-50 text-orange-700'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
                        >
                            <item.icon className={`mr-3 h-5 w-5 ${activeTab === item.id ? 'text-orange-600' : 'text-gray-400'}`} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-gray-100">
                    <div className="relative">
                        <button
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                            className="flex items-center w-full p-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
                        >
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
                                {user?.user_metadata?.full_name ? user.user_metadata.full_name[0].toUpperCase() : 'S'}
                            </div>
                            <div className="ml-3 flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-700 truncate">
                                    {user?.user_metadata?.full_name || 'Subham Kumar Saw'}
                                </p>
                                <p className="text-xs text-gray-500 truncate">Manager</p>
                            </div>
                        </button>

                        {/* Profile Menu Popover */}
                        {showProfileMenu && (
                            <div className="absolute bottom-full left-0 w-full mb-2 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50 animate-in fade-in slide-in-from-bottom-2">
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <LogOut size={16} className="mr-2" />
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header (Desktop & Mobile) */}
                <header className="flex items-center justify-between h-16 px-4 sm:px-8 bg-white border-b border-gray-200">
                    <div className="flex items-center">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 -ml-2 text-gray-400 rounded-md hover:text-gray-500 hover:bg-gray-100 shadow-sm mr-4"
                        >
                            <Menu size={24} />
                        </button>
                        <div className="flex flex-col lg:hidden">
                            <span className="text-xl font-bold text-gray-900">BrickMaster</span>
                            <span className="text-[10px] text-gray-400 font-mono">v1.1.9</span>
                        </div>
                    </div>

                    {/* GLOBAL DATE PICKER */}
                    <div className="flex items-center gap-3">
                        <span className="text-gray-500 text-sm hidden sm:inline">Global Date:</span>
                        <input
                            type="date"
                            value={globalDate}
                            onChange={(e) => setGlobalDate(e.target.value)}
                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-none shadow-sm"
                        />
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-8">
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
