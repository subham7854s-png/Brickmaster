import React, { useState } from 'react';
import { useLabor } from '../context/LaborContext';

import { useSales } from '../context/SalesContext';
import { usePurchase } from '../context/PurchaseContext';
import { usePathai } from '../context/PathaiContext';
import { useTransport } from '../context/TransportContext';
import { useKachi } from '../context/KachiContext';
import { useFireMan } from '../context/FireManContext';
import { useNikashi } from '../context/NikashiContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Calendar, Users, Hammer, Flame, Truck, ShoppingCart, Wallet, IndianRupee, ArrowUpCircle, Package, AlertTriangle } from 'lucide-react';

import AnalyticsModal from '../components/AnalyticsModal';

const Dashboard = () => {
    // ... existing hooks ...
    const globalDateContext = useGlobalDate();
    const selectedDate = globalDateContext?.globalDate || new Date().toISOString().split('T')[0];

    // Safely consume contexts
    const laborContext = useLabor();

    const salesContext = useSales();
    const purchaseContext = usePurchase();
    const pathaiContext = usePathai();
    const transportContext = useTransport();
    const kachiContext = useKachi();
    const fireManContext = useFireMan();
    const nikashiContext = useNikashi();

    // Analytics State
    const [analyticsMetric, setAnalyticsMetric] = useState(null); // 'sales', 'expenses', 'labor', 'pathai'
    const [analyticsPeriod, setAnalyticsPeriod] = useState('7days');

    // ... useEffect for missing contexts ...

    // Default to empty arrays if context is missing
    const laborers = laborContext?.laborers || [];
    const attendance = laborContext?.attendance || [];
    const salesOrders = salesContext?.orders || [];
    const purchaseLogs = purchaseContext?.purchases || [];
    const pathaiLogs = pathaiContext?.pathaiLogs || [];
    const transportLogs = transportContext?.transportLogs || [];
    const kachiLogs = kachiContext?.kachiLogs || [];
    const fireManLogs = fireManContext?.fireManLogs || [];
    const nikashiLogs = nikashiContext?.nikashiLogs || [];

    // --- Stats Calculations ---

    // 1. Labor
    const dailyAttendance = attendance
        .filter(a => a.date && a.date.startsWith(selectedDate))
        .sort((a, b) => {
            const priority = { 'Present': 1, 'Half Day': 2, 'Absent': 3 };
            return (priority[a.status] || 4) - (priority[b.status] || 4);
        });
    const laborPresentCount = dailyAttendance.filter(a => a.status === 'Present').length;
    const laborHalfDayCount = dailyAttendance.filter(a => a.status === 'Half Day').length;

    // 2. Finance (Sales & Expenses)
    const dailyOrders = salesOrders.filter(s => (s.order_date && s.order_date.startsWith(selectedDate)) || (s.date && s.date.startsWith(selectedDate))).sort((a, b) => b.id - a.id);
    const totalRevenue = dailyOrders.reduce((sum, order) => sum + (parseFloat(order.total_amount) || 0), 0);

    const dailyPurchases = purchaseLogs.filter(p => p.date && p.date.startsWith(selectedDate));
    const totalExpenses = dailyPurchases.reduce((sum, p) => sum + (parseFloat(p.total_cost) || 0), 0);

    // 3. Works (Production Flow)
    const dailyPathai = pathaiLogs.filter(l => l.date && l.date.startsWith(selectedDate));
    const totalPathai = dailyPathai.reduce((sum, l) => sum + (parseInt(l.quantity) || 0), 0);

    const dailyTransport = transportLogs.filter(l => l.date && l.date.startsWith(selectedDate));
    const totalTransport = dailyTransport.reduce((sum, l) => sum + (parseInt(l.quantity) || 0), 0);

    const dailyKachi = kachiLogs.filter(l => l.date && l.date.startsWith(selectedDate));
    const totalKachi = dailyKachi.reduce((sum, l) => sum + (parseInt(l.quantity) || 0), 0);

    const dailyFireMan = fireManLogs.filter(l => l.date && l.date.startsWith(selectedDate));
    const totalFireMan = dailyFireMan.reduce((sum, l) => sum + (parseInt(l.quantity) || 0), 0);

    const dailyNikashi = nikashiLogs.filter(l => l.date && l.date.startsWith(selectedDate));
    const totalNikashi = dailyNikashi.reduce((sum, l) => sum + (parseInt(l.quantity) || 0), 0);


    // Helper to format date as DD/MM/YYYY
    const formatDate = (isoDate) => {
        if (!isoDate) return '';
        const parts = isoDate.split('-');
        if (parts.length !== 3) return isoDate;
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    // --- Analytics Data Helpers ---
    const getAnalyticsData = () => {
        if (!analyticsMetric) return [];

        const today = new Date();
        const data = [];

        // Helper for local YYYY-MM-DD
        const getLocalDateStr = (d) => {
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        if (analyticsPeriod === '7days') {
            for (let i = 6; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                const dateStr = getLocalDateStr(d);
                const label = d.toLocaleDateString('en-US', { weekday: 'short' });
                const fullLabel = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

                let value = 0;
                if (analyticsMetric === 'sales') {
                    value = salesOrders
                        .filter(o => (o.order_date && o.order_date.startsWith(dateStr)) || (o.date && o.date.startsWith(dateStr)))
                        .reduce((acc, curr) => acc + (parseFloat(curr.total_amount) || 0), 0);
                } else if (analyticsMetric === 'expenses') {
                    value = purchaseLogs
                        .filter(p => p.date && p.date.startsWith(dateStr))
                        .reduce((acc, curr) => acc + (parseFloat(curr.total_cost) || 0), 0);
                } else if (analyticsMetric === 'labor') {
                    const att = attendance.filter(a => a.date && a.date.startsWith(dateStr));
                    // Count: Present = 1, Half Day = 0.5
                    value = att.reduce((acc, curr) => {
                        if (curr.status === 'Present') return acc + 1;
                        if (curr.status === 'Half Day') return acc + 0.5;
                        return acc;
                    }, 0);
                } else if (analyticsMetric === 'pathai') {
                    value = pathaiLogs
                        .filter(l => l.date && l.date.startsWith(dateStr))
                        .reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);
                }

                data.push({ label, fullLabel, value });
            }
        } else {
            // Last 6 Months
            for (let i = 5; i >= 0; i--) {
                const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
                const label = d.toLocaleDateString('en-US', { month: 'short' });
                const fullLabel = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

                let value = 0;
                if (analyticsMetric === 'sales') {
                    value = salesOrders
                        .filter(o => (o.order_date || o.date || '').startsWith(monthStr))
                        .reduce((acc, curr) => acc + (parseFloat(curr.total_amount) || 0), 0);
                } else if (analyticsMetric === 'expenses') {
                    value = purchaseLogs
                        .filter(p => (p.date || '').startsWith(monthStr))
                        .reduce((acc, curr) => acc + (parseFloat(curr.total_cost) || 0), 0);
                } else if (analyticsMetric === 'labor') {
                    const att = attendance.filter(a => (a.date || '').startsWith(monthStr));
                    value = att.reduce((acc, curr) => {
                        if (curr.status === 'Present') return acc + 1;
                        if (curr.status === 'Half Day') return acc + 0.5;
                        return acc;
                    }, 0);
                } else if (analyticsMetric === 'pathai') {
                    value = pathaiLogs
                        .filter(l => (l.date || '').startsWith(monthStr))
                        .reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);
                }

                data.push({ label, fullLabel, value });
            }
        }
        return data;
    };

    const getAnalyticsTitle = () => {
        switch (analyticsMetric) {
            case 'sales': return 'Net Sales Analytics';
            case 'expenses': return 'Expenses Analytics';
            case 'labor': return 'Labor Presence Analytics';
            case 'pathai': return 'Total Pathai Analytics';
            default: return 'Analytics';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Factory Dashboard</h2>
                    <p className="text-gray-500">Daily overview for {formatDate(selectedDate)}</p>
                </div>
                <div className="flex items-center gap-2 bg-orange-100 text-orange-800 px-4 py-2 rounded-lg border border-orange-200 shadow-sm">
                    <Calendar size={20} className="text-orange-600" />
                    <span className="text-sm font-bold">Viewing: {formatDate(selectedDate)}</span>
                </div>
            </div>

            {/* Error Warning if contexts missing */}
            {(!laborContext || !salesContext) && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">System Error: </strong>
                    <span className="block sm:inline">Some data contexts failed to load. Please refresh or contact support.</span>
                </div>
            )}

            {/* Top Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Sales Card */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                            <IndianRupee size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Net Sales</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-2">₹{totalRevenue.toLocaleString()}</p>
                    <button
                        onClick={() => setAnalyticsMetric('sales')}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                        View Analytics <ArrowUpCircle size={12} className="rotate-45" />
                    </button>
                </div>

                {/* Expenses Card */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                            <Wallet size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Expenses</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-2">₹{totalExpenses.toLocaleString()}</p>
                    <button
                        onClick={() => setAnalyticsMetric('expenses')}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                        View Analytics <ArrowUpCircle size={12} className="rotate-45" />
                    </button>
                </div>

                {/* Labor Card */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                            <Users size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Labor Present</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-2">
                        {laborPresentCount} <span className="text-sm text-gray-400 font-normal">Full</span> + {laborHalfDayCount} <span className="text-sm text-gray-400 font-normal">Half</span>
                    </p>
                    <button
                        onClick={() => setAnalyticsMetric('labor')}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                        View Analytics <ArrowUpCircle size={12} className="rotate-45" />
                    </button>
                </div>

                {/* Pathai Card */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 relative group">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                            <Hammer size={20} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Total Pathai</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-2">{totalPathai.toLocaleString()}</p>
                    <button
                        onClick={() => setAnalyticsMetric('pathai')}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
                    >
                        View Analytics <ArrowUpCircle size={12} className="rotate-45" />
                    </button>
                </div>
            </div>

            {/* Works Progress Cards */}
            <h3 className="text-lg font-bold text-gray-800 mt-2">Daily Works Progress</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Kachi */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-bold text-amber-600 uppercase">Kachi (Loaded)</span>
                        <p className="text-xl font-bold text-gray-900">{totalKachi.toLocaleString()}</p>
                    </div>
                    <ArrowUpCircle className="text-amber-400" size={24} />
                </div>

                {/* Fire Man */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-bold text-red-600 uppercase">Fire Man</span>
                        <p className="text-xl font-bold text-gray-900">{totalFireMan.toLocaleString()}</p>
                    </div>
                    <Flame className="text-red-400" size={24} />
                </div>

                {/* Nikashi */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-bold text-blue-600 uppercase">Nikashi (Unloaded)</span>
                        <p className="text-xl font-bold text-gray-900">{totalNikashi.toLocaleString()}</p>
                    </div>
                    <Package className="text-blue-400" size={24} />
                </div>

                {/* Transport */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <span className="text-xs font-bold text-indigo-600 uppercase">Gaadi Wala (Transport)</span>
                        <p className="text-xl font-bold text-gray-900">{totalTransport.toLocaleString()}</p>
                    </div>
                    <Truck className="text-indigo-400" size={24} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* 1. Sales Register */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 bg-green-50">
                        <h4 className="font-bold text-green-800 flex items-center gap-2">
                            <ShoppingCart size={18} /> New Sales Orders
                        </h4>
                    </div>
                    <div className="p-4">
                        {dailyOrders.length > 0 ? (
                            <div className="space-y-3">
                                {dailyOrders.map(order => (
                                    <div key={order.id} className="text-sm border-b border-gray-50 pb-2 last:border-0">
                                        <div className="flex justify-between">
                                            <span className="font-bold text-gray-800">{order.customer_name}</span>
                                            <span className="font-bold text-green-600">₹{parseFloat(order.total_amount).toLocaleString()}</span>
                                        </div>
                                        {order.address && (
                                            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                                                <span className="font-medium">📍 {order.address}</span>
                                            </p>
                                        )}
                                        <p className="text-xs text-gray-400 truncate mt-1">{order.items && order.items.map(i => `${i.item_name} (${i.quantity})`).join(', ')}</p>
                                    </div>
                                ))}
                            </div>
                        ) : <p className="text-sm text-gray-400 italic">No new orders today.</p>}
                    </div>
                </div>

                {/* 2. Labor Attendance */}
                <div className="bg-white rounded-xl shadow-md border border-orange-200 overflow-hidden ring-1 ring-orange-100">
                    <div className="px-6 py-4 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white">
                        <h4 className="font-bold text-orange-800 flex items-center gap-2">
                            <Users size={18} className="text-orange-600" /> Labor Attendance List
                        </h4>
                    </div>
                    <div className="p-0">
                        {dailyAttendance.length > 0 ? (
                            <div className="divide-y divide-gray-100">
                                {dailyAttendance.map(att => {
                                    const laborer = laborers.find(l => l.id === att.laborer_id);
                                    return (
                                        <div key={att.id} className="flex items-center justify-between p-3 hover:bg-orange-50/50 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${att.status === 'Present' ? 'bg-green-100 text-green-700' :
                                                    att.status === 'Half Day' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-red-100 text-red-700'
                                                    }`}>
                                                    {laborer ? laborer.name.charAt(0).toUpperCase() : '?'}
                                                </div>
                                                <span className="font-medium text-gray-900">
                                                    {laborer ? laborer.name : 'Unknown'}
                                                    {laborer && laborer.is_active === false && (
                                                        <span className="text-red-500 text-xs ml-1 font-bold">(Deleted)</span>
                                                    )}
                                                </span>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold shadow-sm ${att.status === 'Present' ? 'bg-green-100 text-green-800 border border-green-200' :
                                                att.status === 'Half Day' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                                                    'bg-red-100 text-red-800 border border-red-200'
                                                }`}>
                                                {att.status}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <Users className="mx-auto h-10 w-10 text-gray-300 mb-2" />
                                <p className="text-gray-500">No attendance marked for this date.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* Analytics Modal */}
            <AnalyticsModal
                isOpen={!!analyticsMetric}
                onClose={() => setAnalyticsMetric(null)}
                title={getAnalyticsTitle()}
                data={getAnalyticsData()}
                type={(analyticsMetric === 'sales' || analyticsMetric === 'expenses') ? 'currency' : 'count'}
                period={analyticsPeriod}
                onPeriodChange={setAnalyticsPeriod}
            />
        </div>
    );
};

export default Dashboard;


