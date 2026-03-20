import React, { useState, useEffect } from 'react';
import { useProduction } from '../context/ProductionContext';
import { useLabor } from '../context/LaborContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, Save, Calendar, User, Truck, ClipboardList, Loader2, X } from 'lucide-react';

const Kachi = () => {
    const { loading, addLog, getLogsByStage } = useProduction();
    const { laborers } = useLabor();

    // Global Date
    const { globalDate: selectedDateFilter } = useGlobalDate();

    // Get logs specific to this stage
    const kachiLogs = getLogsByStage('kachi');

    // Add New Log State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Initialize with global date
    const [newLog, setNewLog] = useState({
        date: selectedDateFilter,
        laborer_name: '',
        quantity: '',
        notes: ''
    });

    // Sync form date with global date
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setNewLog(prev => ({ ...prev, date: selectedDateFilter }));
    }, [selectedDateFilter]);

    // Filter by Global Date
    const dailyLogs = kachiLogs.filter(log => log.date && log.date.startsWith(selectedDateFilter));
    const totalDailyQuantity = dailyLogs.reduce((acc, curr) => acc + (parseInt(curr.quantity) || 0), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newLog.laborer_name || !newLog.quantity) return;

        // Add stage identifier
        await addLog({
            ...newLog,
            stage: 'kachi',
            quantity: parseInt(newLog.quantity) || 0
        });
        setIsAddModalOpen(false);
        setNewLog({
            date: selectedDateFilter,
            laborer_name: '',
            quantity: '',
            notes: ''
        });
    };

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
    );

    return (
        <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        Kachi (Loading)
                    </h2>
                    <p className="text-sm text-gray-500">Track raw bricks loaded to kiln.</p>
                </div>
                <div className="flex gap-2">
                    {/* Global Date Display */}
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Viewing: {selectedDateFilter}
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors shadow-sm"
                    >
                        <Plus size={18} /> Add Load
                    </button>
                </div>
            </div>

            {/* Daily Stats */}
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 mb-6 flex items-center justify-between">
                <div>
                    <p className="text-orange-600 text-xs font-bold uppercase tracking-wide">Total Loaded Today ({selectedDateFilter})</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{totalDailyQuantity.toLocaleString()}</p>
                </div>
                <div className="bg-white p-3 rounded-full shadow-sm text-orange-500">
                    <Truck size={24} />
                </div>
            </div>

            {/* Logs List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                        <tr>
                            <th className="px-6 py-3 font-medium">Laborer Name</th>
                            <th className="px-6 py-3 font-medium text-right">Quantity</th>
                            <th className="px-6 py-3 font-medium">Notes</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {dailyLogs.length > 0 ? (
                            dailyLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-3 font-medium text-gray-900">{log.laborer_name}</td>
                                    <td className="px-6 py-3 text-right font-bold text-orange-600">{parseInt(log.quantity).toLocaleString()}</td>
                                    <td className="px-6 py-3 text-gray-500">{log.notes || '-'}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" className="px-6 py-8 text-center text-gray-400 italic">
                                    No loading records found for {selectedDateFilter}.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-gray-900">Add Kachi Load</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="date"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                                        value={newLog.date}
                                        onChange={e => setNewLog({ ...newLog, date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Laborer / Group</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        list="laborers"
                                        placeholder="Select or type name"
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                        value={newLog.laborer_name}
                                        onChange={e => setNewLog({ ...newLog, laborer_name: e.target.value })}
                                        required
                                    />
                                    <datalist id="laborers">
                                        {laborers.filter(l => l.is_active !== false && l.role && l.role.toLowerCase().includes('kachi')).map(l => (
                                            <option key={l.id} value={l.name}>{l.name}</option>
                                        ))}
                                    </datalist>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (Bricks)</label>
                                <div className="relative">
                                    <Truck className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="number"
                                        placeholder="0"
                                        required
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                                        value={newLog.quantity}
                                        onChange={e => setNewLog({ ...newLog, quantity: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                <div className="relative">
                                    <ClipboardList className="absolute left-3 top-3 text-gray-400" size={18} />
                                    <textarea
                                        rows="2"
                                        placeholder="Optional details..."
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                                        value={newLog.notes}
                                        onChange={e => setNewLog({ ...newLog, notes: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all flex justify-center items-center gap-2"
                            >
                                <Save size={20} /> Save Record
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Kachi;
