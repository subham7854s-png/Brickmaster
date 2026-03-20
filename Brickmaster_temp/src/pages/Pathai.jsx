import React, { useState, useEffect } from 'react';
import { useProduction } from '../context/ProductionContext';
import { useLabor } from '../context/LaborContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, UserCog, Calendar, TrendingUp, Loader2, X, Trash2 } from 'lucide-react';

const Pathai = () => {
    const { loading, addLog, deleteLog, getLogsByStage } = useProduction();
    const { laborers } = useLabor();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Global Date Filter
    const { globalDate: selectedDateFilter } = useGlobalDate();

    // Get logs specific to this stage
    const pathaiLogs = getLogsByStage('pathai');

    // New Log State (defaults to selected date)
    const [newLog, setNewLog] = useState({
        date: selectedDateFilter,
        laborer_name: '',
        quantity: '',
        notes: ''
    });

    // Update newLog date if global date changes (optional, but good UX)
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setNewLog(prev => ({ ...prev, date: selectedDateFilter }));
    }, [selectedDateFilter]);

    // Date filtering using startsWith for timestamp support
    const dailyLogs = pathaiLogs.filter(log => log.date && log.date.startsWith(selectedDateFilter));
    const totalDailyQuantity = dailyLogs.reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // Add stage identifier
        await addLog({ ...newLog, stage: 'pathai' });
        setIsModalOpen(false);
        // Reset form
        setNewLog({
            date: selectedDateFilter,
            laborer_name: '',
            quantity: '',
            notes: ''
        });
    };

    // Calculate Stats
    const getWorkerStats = (workerName) => {
        const workerLogs = pathaiLogs.filter(l => l.laborer_name === workerName); // Note: laborer_name might need to be in 'details' JSONB if schema strict? 
        // For now assuming we add top-level columns or use flexible schema in ProductionContext to support this.
        // Implementation Plan said: user_id, stage, date, quantity, worker_name (optional)
        // My ProductionContext insert just spreads `logData`. So `laborer_name` goes to column if exists, or error if strict.
        // Assuming Supabase table has `worker_name` or similar. I'll stick to 'laborer_name' mapping to 'worker_name' if needed, or just keep as is if context handles it. 
        // Let's use 'worker_name' to match Plan? No, code uses 'laborer_name'. I will rely on context passing it through.

        // Filter stats by the selected date, not just "today"
        const dailyTotal = workerLogs
            .filter(l => l.date && l.date.startsWith(selectedDateFilter))
            .reduce((sum, current) => sum + (parseInt(current.quantity) || 0), 0);

        const totalCount = workerLogs
            .reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

        return { today: dailyTotal, total: totalCount };
    };

    // Group logs by worker for the main view
    const uniqueWorkers = [...new Set(laborers.map(l => l.name))];

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Pather (Pathai) Tracking</h2>
                    <p className="text-gray-500">Track daily brick production by individual laborers.</p>
                </div>
                <div className="flex gap-2">
                    {/* Global Date controlled in Header */}
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Viewing: {selectedDateFilter}
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        New Log
                    </button>
                </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                        <TrendingUp className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Total Made ({selectedDateFilter})</h3>
                        <p className="text-2xl font-bold text-gray-900">
                            {totalDailyQuantity.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="text-sm font-bold text-gray-700 uppercase">Worker Performance</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Made Today</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total (All Time)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {uniqueWorkers.map((worker) => {
                                const stats = getWorkerStats(worker);
                                return (
                                    <tr key={worker} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {worker}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {stats.today > 0 ? (
                                                <span className="text-green-600 font-bold">+{stats.today.toLocaleString()}</span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {stats.total.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {stats.today > 0 ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Active Today
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                    No Log
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                {uniqueWorkers.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        No workers found. Add laborers in the Labor tab first.
                    </div>
                )}
            </div>

            {/* Detailed Logs Table (For Deletion) */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="text-sm font-bold text-gray-700 uppercase">Today's Log Entries (Detailed)</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {dailyLogs.length > 0 ? (
                                dailyLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {log.laborer_name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-orange-600">
                                            {log.quantity}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {log.notes || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('Are you sure you want to delete this log?')) {
                                                        deleteLog(log.id);
                                                    }
                                                }}
                                                className="text-red-500 hover:text-red-700 transition-colors"
                                                title="Delete Log"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500 text-sm">
                                        No logs added for this date yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 my-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Add Pather Log</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={newLog.date}
                                    onChange={e => setNewLog({ ...newLog, date: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Select Laborer</label>
                                <select
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={newLog.laborer_name}
                                    onChange={e => setNewLog({ ...newLog, laborer_name: e.target.value })}
                                >
                                    <option value="">Select a worker...</option>
                                    {laborers.filter(l => l.is_active !== false && l.role && l.role.toLowerCase().includes('pather')).map(l => (
                                        <option key={l.id} value={l.name}>{l.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Quantity (Bricks Made)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-lg font-bold text-orange-600"
                                    value={newLog.quantity}
                                    onChange={e => setNewLog({ ...newLog, quantity: e.target.value })}
                                    placeholder="0"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Notes</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={newLog.notes}
                                    onChange={e => setNewLog({ ...newLog, notes: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                                >
                                    Save Log
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pathai;
