import React, { useState, useEffect } from 'react';
import { useTransport } from '../context/TransportContext';
import { useLabor } from '../context/LaborContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, Truck, Calendar, Loader2, X } from 'lucide-react';

const Transport = () => {
    const { transportLogs, loading, addTransportLog } = useTransport();
    const { laborers } = useLabor();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Global Date Filter
    const { globalDate: selectedDateFilter } = useGlobalDate();

    const [newLog, setNewLog] = useState({
        date: selectedDateFilter,
        laborer_name: '',
        quantity: '',
        trip_count: '',
        bricks_per_trip: '', // New field
        notes: ''
    });

    // Update form date when global date changes
    useEffect(() => {
    }, [selectedDateFilter]);

    // Auto-calculate Total Quantity removed from effect to onChange handlers

    // Filter by Global Date
    const dailyLogs = transportLogs.filter(log => log.date && log.date.startsWith(selectedDateFilter));
    const totalDailyQuantity = dailyLogs.reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const logToSubmit = {
            ...newLog,
            quantity: parseInt(newLog.quantity) || 0,
            trip_count: parseInt(newLog.trip_count) || 0,
            bricks_per_trip: parseInt(newLog.bricks_per_trip) || 0
        };
        await addTransportLog(logToSubmit);
        setIsModalOpen(false);
        setNewLog({
            date: selectedDateFilter,
            laborer_name: '',
            quantity: '',
            trip_count: '',
            bricks_per_trip: '',
            notes: ''
        });
    };

    // Calculate Stats
    const getWorkerStats = (workerName) => {
        const workerLogs = transportLogs.filter(l => l.laborer_name === workerName);

        // Filter stats by the selected date
        const dailyCount = workerLogs
            .filter(l => l.date && l.date.startsWith(selectedDateFilter))
            .reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

        const totalCount = workerLogs
            .reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

        return { today: dailyCount, total: totalCount };
    };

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
                    <h2 className="text-2xl font-bold text-gray-900">Gaadi Wala (Transport)</h2>
                    <p className="text-gray-500">Track bricks transported to chimney.</p>
                </div>
                <div className="flex gap-2">
                    {/* Global Date controlled in Header */}
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Viewing: {selectedDateFilter}
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        New Log
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-indigo-50 text-indigo-600 mr-4">
                        <Truck className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Moved Today ({selectedDateFilter})</h3>
                        <p className="text-2xl font-bold text-gray-900">
                            {totalDailyQuantity.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="text-sm font-bold text-gray-700 uppercase">Transporter Performance</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Moved Today</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Moved</th>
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
                                                <span className="text-indigo-600 font-bold">+{stats.today.toLocaleString()}</span>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {stats.total.toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {stats.today > 0 ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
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

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 my-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Add Transport Log</h3>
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
                                    {laborers.filter(l => l.is_active !== false && l.role && l.role.toLowerCase().includes('gaadi')).map(l => (
                                        <option key={l.id} value={l.name}>{l.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Trip Calculation Inputs */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Bricks</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newLog.bricks_per_trip}
                                        onChange={e => {
                                            const val = e.target.value;
                                            const trips = parseFloat(newLog.trip_count) || 0;
                                            const perTrip = parseFloat(val) || 0;
                                            setNewLog({
                                                ...newLog,
                                                bricks_per_trip: val,
                                                quantity: (trips > 0 && perTrip > 0) ? (trips * perTrip) : newLog.quantity
                                            });
                                        }}
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Trips</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newLog.trip_count}
                                        onChange={e => {
                                            const val = e.target.value;
                                            const trips = parseFloat(val) || 0;
                                            const perTrip = parseFloat(newLog.bricks_per_trip) || 0;
                                            setNewLog({
                                                ...newLog,
                                                trip_count: val,
                                                quantity: (trips > 0 && perTrip > 0) ? (trips * perTrip) : newLog.quantity
                                            });
                                        }}
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Total Quantity (Calculated)</label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-lg font-bold text-indigo-600 bg-gray-50"
                                    value={newLog.quantity}
                                    onChange={e => setNewLog({ ...newLog, quantity: e.target.value })}
                                    placeholder="Total bricks"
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

export default Transport;
