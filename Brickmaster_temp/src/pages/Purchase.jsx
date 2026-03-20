import React, { useState, useEffect } from 'react';
import { usePurchase } from '../context/PurchaseContext';
import { useInventory } from '../context/InventoryContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, Wallet, TrendingDown, Calendar, Loader2 } from 'lucide-react';

const Purchase = () => {
    const { purchases, loading, addPurchase } = usePurchase();
    const { inventory, updateStock, addItem } = useInventory();

    // Global Date
    const { globalDate: selectedDate } = useGlobalDate();

    const [isModalOpen, setIsModalOpen] = useState(false);

    const [newPurchase, setNewPurchase] = useState({
        date: selectedDate,
        item_name: '',
        category: 'Coal', // This will now represent "Item Type"
        quantity: '',
        unit: 'tons',
        cost_per_unit: '',
        total_cost: '',
        vendor: '',
        notes: ''
    });

    // Auto-calculate Total Cost or Cost/Unit
    const handleCostChange = (type, value) => {
        setNewPurchase(prev => {
            const qty = parseFloat(type === 'quantity' ? value : prev.quantity) || 0;
            const unitCost = parseFloat(type === 'cost_per_unit' ? value : prev.cost_per_unit) || 0;
            const totalCost = parseFloat(type === 'total_cost' ? value : prev.total_cost) || 0;

            if (type === 'cost_per_unit') {
                const newUnitCost = parseFloat(value) || 0;
                return {
                    ...prev,
                    cost_per_unit: value,
                    total_cost: (qty > 0 && value !== '') ? (newUnitCost * qty).toFixed(2) : (value === '' ? '' : prev.total_cost)
                };
            } else if (type === 'total_cost') {
                const newTotal = parseFloat(value) || 0;
                return {
                    ...prev,
                    total_cost: value,
                    cost_per_unit: (qty > 0 && value !== '') ? (newTotal / qty).toFixed(2) : (value === '' ? '' : prev.cost_per_unit)
                };
            } else if (type === 'quantity') {
                const newQty = parseFloat(value) || 0;
                if (unitCost > 0) {
                    return {
                        ...prev,
                        quantity: value,
                        total_cost: (value !== '' && unitCost > 0) ? (newQty * unitCost).toFixed(2) : ''
                    };
                } else if (totalCost > 0 && newQty > 0) {
                    return {
                        ...prev,
                        quantity: value,
                        cost_per_unit: (totalCost / newQty).toFixed(2)
                    };
                }
                return { ...prev, quantity: value, total_cost: value === '' ? '' : prev.total_cost };
            }
            return prev;
        });
    };

    // Sync form date with global date
    useEffect(() => {
    }, [selectedDate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await addPurchase(newPurchase);

        if (result.success) {
            // Auto-sync with Inventory
            try {
                const quantity = parseFloat(newPurchase.quantity) || 0;
                let inventoryName = newPurchase.item_name;

                // Compose name compatible with Inventory naming convention
                if (newPurchase.category === 'Coal') {
                    inventoryName = `Coal (${newPurchase.item_name})`;
                } else if (newPurchase.category === 'Jalwan') {
                    inventoryName = `Jalwan (${newPurchase.item_name})`;
                }

                const existingItem = inventory.find(item =>
                    item.name.toLowerCase() === inventoryName.toLowerCase()
                );

                if (existingItem) {
                    await updateStock(existingItem.id, existingItem.quantity + quantity);
                } else {
                    // Create new inventory item if not found
                    await addItem({
                        name: inventoryName,
                        category: 'Raw Material',
                        quantity: quantity,
                        unit: newPurchase.unit,
                        cost_per_unit: parseFloat(newPurchase.cost_per_unit) || 0,
                        total_cost: parseFloat(newPurchase.total_cost) || 0,
                        min_stock: 0
                    });
                }
            } catch (invError) {
                console.error('Inventory Sync Error:', invError);
            }

            setIsModalOpen(false);
            setNewPurchase({
                date: selectedDate,
                item_name: '',
                category: 'Coal',
                quantity: '',
                unit: 'tons',
                cost_per_unit: '',
                total_cost: '',
                vendor: '',
                notes: ''
            });
        } else {
            console.error('Failed to add purchase:', result.error);
            alert(`Failed to save purchase: ${result.error.message || 'Unknown error'}. \n\nPlease ensure you have run the SQL script in Supabase to add the missing columns.`);
        }
    };

    const itemTypes = ['Coal', 'Jalwan', 'Bhusa', 'Diesel', 'Other'];

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
    );

    // Filter purchases by Global Date
    const dailyPurchases = purchases.filter(p => p.date && p.date.startsWith(selectedDate));
    // Expenses for Selected Date
    const dailyExpenses = dailyPurchases.reduce((acc, curr) => acc + (parseFloat(curr.total_cost) || 0), 0);

    // Monthly Expenses (derived from selected date's month)
    const selectedMonth = new Date(selectedDate).getMonth();
    const selectedYear = new Date(selectedDate).getFullYear();
    const monthlyExpenses = purchases
        .filter(p => {
            if (!p.date) return false;
            const d = new Date(p.date.split('T')[0]); // Ensure parsing is consistent
            return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
        })
        .reduce((acc, curr) => acc + (parseFloat(curr.total_cost) || 0), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Purchase & Expenses</h2>
                    <p className="text-gray-500">Track raw material purchases and factory expenses.</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Viewing: {selectedDate}
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        New Purchase
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-red-50 text-red-600 mr-4">
                        <Wallet className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Daily Expenses</h3>
                        <p className="text-2xl font-bold text-gray-900">
                            ₹{dailyExpenses.toLocaleString()}
                        </p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-orange-50 text-orange-600 mr-4">
                        <Calendar className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Monthly Total</h3>
                        <p className="text-2xl font-bold text-gray-900">
                            ₹{monthlyExpenses.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty/Unit</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost/Unit</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor/Notes</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {dailyPurchases.length > 0 ? dailyPurchases.map((p) => (
                                <tr key={p.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{p.item_name || 'Unnamed'}</div>
                                        <div className="text-xs text-gray-500">{p.category}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {p.quantity} {p.unit}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {p.cost_per_unit ? `₹${parseFloat(p.cost_per_unit).toLocaleString()}` : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-orange-600">
                                        ₹{parseFloat(p.total_cost).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <div className="text-gray-900">{p.vendor || '-'}</div>
                                        <div className="text-xs text-gray-400">{p.notes}</div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                        No purchases found for {selectedDate}.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 my-8">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Purchase</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date</label>
                                <input
                                    type="date"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                                    value={newPurchase.date}
                                    readOnly
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Item Type</label>
                                    <select
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newPurchase.category}
                                        onChange={e => {
                                            const type = e.target.value;
                                            let unit = newPurchase.unit;
                                            let name = newPurchase.item_name;
                                            if (type === 'Diesel') {
                                                unit = 'liters';
                                                name = 'Diesel';
                                            }
                                            else if (['Coal', 'Jalwan', 'Bhusa'].includes(type)) {
                                                unit = 'tons';
                                            }
                                            setNewPurchase({ ...newPurchase, category: type, unit: unit, item_name: name });
                                        }}
                                    >
                                        {itemTypes.map(item => <option key={item} value={item}>{item}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Item Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newPurchase.item_name}
                                        onChange={e => setNewPurchase({ ...newPurchase, item_name: e.target.value })}
                                        placeholder="e.g. Steam, Bharat Diesel"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newPurchase.quantity}
                                        onChange={e => handleCostChange('quantity', e.target.value)}
                                        placeholder="0"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Unit</label>
                                    <select
                                        className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 ${newPurchase.category === 'Diesel' ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                                        value={newPurchase.unit}
                                        disabled={newPurchase.category === 'Diesel'}
                                        onChange={e => setNewPurchase({ ...newPurchase, unit: e.target.value })}
                                    >
                                        {newPurchase.category === 'Diesel' ? (
                                            <option value="liters">Liters</option>
                                        ) : ['Coal', 'Jalwan', 'Bhusa'].includes(newPurchase.category) ? (
                                            <>
                                                <option value="tons">Tons</option>
                                                <option value="kg">Kg</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="tons">Tons</option>
                                                <option value="kg">Kg</option>
                                                <option value="liters">Liters</option>
                                                <option value="pcs">Pcs</option>
                                                <option value="trip">Trip</option>
                                            </>
                                        )}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cost/Unit (₹)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                        value={newPurchase.cost_per_unit}
                                        onChange={e => handleCostChange('cost_per_unit', e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Total Cost (₹)*</label>
                                    <input
                                        type="number"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-lg font-bold text-orange-600"
                                        value={newPurchase.total_cost}
                                        onChange={e => handleCostChange('total_cost', e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Vendor (Optional)</label>
                                <input
                                    type="text"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                    value={newPurchase.vendor}
                                    onChange={e => setNewPurchase({ ...newPurchase, vendor: e.target.value })}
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
                                    Save Expense
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Purchase;
