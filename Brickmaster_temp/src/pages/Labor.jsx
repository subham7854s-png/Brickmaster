import React, { useState } from 'react';
import { useLabor } from '../context/LaborContext';
import { useProduction } from '../context/ProductionContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, Users, CheckCircle, IndianRupee, Pencil, Trash2, Loader2, Save, X } from 'lucide-react';

const Labor = () => {
    // Safe destructuring with fallback
    const laborContext = useLabor();
    const productionContext = useProduction();

    // Production Context might be null if not wrapped, but App.jsx wraps it.
    const productionLogs = productionContext?.productionLogs || [];

    const laborers = laborContext?.laborers || [];
    const attendance = laborContext?.attendance || [];
    // const loading = laborContext?.loading || false;
    const markAttendance = laborContext?.markAttendance || (() => { });
    const addLaborer = laborContext?.addLaborer || (async () => ({ success: false }));
    const updateLaborer = laborContext?.updateLaborer || (async () => { });
    const deleteLaborer = laborContext?.deleteLaborer || (async () => { });

    // Local State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [currentLaborerId, setCurrentLaborerId] = useState(null);
    const [formData, setFormData] = useState({ name: '', role: 'Pather', daily_wage: '' });
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [laborerToDelete, setLaborerToDelete] = useState(null);

    // Global Date
    const globalDateContext = useGlobalDate();
    const selectedDate = globalDateContext?.globalDate || new Date().toISOString().split('T')[0];

    // Piece Rate Logic
    const PIECE_RATE_ROLES = ['Pather', 'Kachi', 'Fire Man', 'Nikashi', 'Gaadi Wala'];
    const ROLE_STAGE_MAP = {
        'Pather': 'pathai',
        'Kachi': 'kachi',
        'Fire Man': 'fireman',
        'Nikashi': 'nikashi',
        'Gaadi Wala': 'transport' // Matches tab ID in Production.jsx
    };

    // Derived State
    // Filter active laborers for the main list
    const activeLaborers = laborers.filter(l => l.is_active !== false);

    // For display, we might want to include inactive ones if they have attendance on this day?
    // But for now, let's just show active ones in the list to manage.
    // Actually, dashboard shows attendance regardless.
    // Here we manage the roster.
    const displayLaborers = activeLaborers;

    // Stats
    const dailyAttendance = attendance.filter(a => a.date && a.date.startsWith(selectedDate));
    const presentCount = dailyAttendance.filter(a => a.status === 'Present').length;
    // const halfDayCount = dailyAttendance.filter(a => a.status === 'Half Day').length;

    // Optimize production querying to prevent massive UI lag when data is large (O(N) instead of O(N*M))
    const dailyProductionMap = React.useMemo(() => {
        const map = {};
        const logsToday = productionLogs.filter(l => l.date && l.date.startsWith(selectedDate));
        
        logsToday.forEach(log => {
            if (!log.laborer_name) return;
            const stage = log.stage || 'pathai'; // fallback for old pathai logs
            const key = `${log.laborer_name}_${stage}`;
            if (!map[key]) map[key] = 0;
            map[key] += (parseInt(log.quantity) || 0);
        });
        return map;
    }, [productionLogs, selectedDate]);

    // Wage Calculation
    const totalWageToday = React.useMemo(() => laborers.reduce((sum, worker) => {
        // Check if piece rate
        if (PIECE_RATE_ROLES.includes(worker.role)) {
            const stage = ROLE_STAGE_MAP[worker.role];
            if (!stage) return sum;

            // Fast lookup O(1)
            const totalQty = dailyProductionMap[`${worker.name}_${stage}`] || 0;
            const rateInfo = parseFloat(worker.daily_wage) || 0;
            const pay = (totalQty / 1000) * rateInfo;
            return sum + pay;
        } else {
            // Daily wage logic
            const att = dailyAttendance.find(a => a.laborer_id === worker.id);
            if (!att) return sum;
            if (att.status === 'Present') return sum + (parseFloat(worker.daily_wage) || 0);
            if (att.status === 'Half Day') return sum + ((parseFloat(worker.daily_wage) || 0) / 2);
            return sum;
        }
        // eslint-disable-next-line react-hooks/preserve-manual-memoization
    }, 0), [laborers, PIECE_RATE_ROLES, ROLE_STAGE_MAP, dailyProductionMap, dailyAttendance]);


    const getStatusForDate = (id) => {
        const record = dailyAttendance.find(a => a.laborer_id === id);
        return record ? record.status : 'Not Marked';
    };

    // Handlers
    const openAddModal = () => {
        setModalMode('add');
        setFormData({ name: '', role: 'Pather', daily_wage: '' });
        setIsModalOpen(true);
    };

    const openEditModal = (laborer) => {
        setModalMode('edit');
        setCurrentLaborerId(laborer.id);
        setFormData({ name: laborer.name, role: laborer.role, daily_wage: laborer.daily_wage });
        setIsModalOpen(true);
    };

    const openDeleteModal = (laborer) => {
        setLaborerToDelete(laborer);
        setIsDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (laborerToDelete) {
            await deleteLaborer(laborerToDelete.id);
            setIsDeleteModalOpen(false);
            setLaborerToDelete(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (modalMode === 'add') {
            await addLaborer(formData);
        } else {
            await updateLaborer(currentLaborerId, formData);
        }
        setIsModalOpen(false);
    };

    if (!laborContext) {
        return <div className="p-8 text-red-600">Error: Labor Context not loaded.</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Labor Management</h2>
                    <p className="text-gray-500">Track worker attendance and wages.</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Date: {selectedDate}
                    </div>
                    <button
                        onClick={openAddModal}
                        className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        Add Worker
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Total Workers</h3>
                        <p className="text-2xl font-bold text-gray-900">{displayLaborers.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-green-50 text-green-600 mr-4">
                        <CheckCircle className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Present Today</h3>
                        <p className="text-2xl font-bold text-gray-900">{presentCount}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-yellow-50 text-yellow-600 mr-4">
                        <IndianRupee className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Daily Wages (Today)</h3>
                        <p className="text-2xl font-bold text-gray-900">₹{totalWageToday.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-gray-700 uppercase">Attendance & Action List</h3>
                    <span className="text-xs text-gray-500">Filtered by Active Only</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Worker Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate / Wage</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status ({selectedDate})</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pay</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {displayLaborers.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        <p className="mb-4">No active workers found.</p>
                                    </td>
                                </tr>
                            )}
                            {displayLaborers.map((worker) => {
                                const status = getStatusForDate(worker.id, selectedDate);
                                let pay = 0;
                                let isPieceRate = PIECE_RATE_ROLES.includes(worker.role);
                                let productionQty = 0;

                                if (isPieceRate) {
                                    // Piece Rate Calculation - Fast Lookup O(1)
                                    const stage = ROLE_STAGE_MAP[worker.role];
                                    productionQty = dailyProductionMap[`${worker.name}_${stage}`] || 0;
                                    pay = (productionQty / 1000) * (worker.daily_wage || 0);
                                } else {
                                    // Daily Wage Calculation
                                    if (status === 'Present') pay = worker.daily_wage;
                                    if (status === 'Half Day') pay = worker.daily_wage / 2;
                                }

                                return (
                                    <tr key={worker.id} className="hover:bg-gray-50 group">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-medium text-gray-900">{worker.name}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {worker.role}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {isPieceRate ? (
                                                <span className="text-orange-600 font-mono text-xs">₹{worker.daily_wage}/1k</span>
                                            ) : (
                                                <span>₹{worker.daily_wage}/day</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => markAttendance(worker.id, 'Present', selectedDate)}
                                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all
                             ${status === 'Present' ? 'bg-green-600 text-white ring-2 ring-green-300' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                                                >
                                                    P
                                                </button>
                                                <button
                                                    onClick={() => markAttendance(worker.id, 'Half Day', selectedDate)}
                                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all
                             ${status === 'Half Day' ? 'bg-yellow-500 text-white ring-2 ring-yellow-300' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'}`}
                                                >
                                                    HD
                                                </button>
                                                <button
                                                    onClick={() => markAttendance(worker.id, 'Absent', selectedDate)}
                                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all
                             ${status === 'Absent' ? 'bg-red-600 text-white ring-2 ring-red-300' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}
                                                >
                                                    A
                                                </button>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                            <div>₹{pay.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                                            {isPieceRate && productionQty > 0 && (
                                                <div className="text-[10px] text-gray-500">({productionQty} bricks)</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => openEditModal(worker)}
                                                    className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-blue-50"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(worker)}
                                                    className="text-gray-400 hover:text-red-600 p-1 rounded hover:bg-red-50"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">
                                {modalMode === 'add' ? 'Add New Worker' : 'Edit Worker'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option>Pather</option>
                                    <option>Kachi</option>
                                    <option>Fire Man</option>
                                    <option>Nikashi</option>
                                    <option>Gaadi Wala</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">
                                    {['Pather', 'Kachi', 'Fire Man', 'Nikashi', 'Gaadi Wala'].includes(formData.role) ? 'Rate per 1000 Bricks (₹)' : 'Daily Wage (₹)'}
                                </label>
                                <input
                                    type="number"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={formData.daily_wage}
                                    onChange={e => setFormData({ ...formData, daily_wage: e.target.value })}
                                    placeholder="0"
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
                                    className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex justify-center items-center gap-2"
                                >
                                    <Save size={18} />
                                    {modalMode === 'add' ? 'Add Worker' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
                        <div className="text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <Trash2 className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Worker?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Are you sure you want to delete <strong>{laborerToDelete?.name}</strong>? This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsDeleteModalOpen(false)}
                                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Labor;
