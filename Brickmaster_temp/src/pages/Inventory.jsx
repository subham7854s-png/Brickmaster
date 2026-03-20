import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Plus, Trash2, AlertTriangle, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';

const Inventory = () => {
    const { inventory, loading, updateStock, addItem, deleteItem, getLowStockItems } = useInventory();
    console.log('[DEBUG] Inventory Rerender, count:', inventory.length);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // State for new item form
    const [newItem, setNewItem] = useState({
        type: 'Other', // 'Coal', 'Jalwan', 'Bhusa', 'Diesel', 'Other'
        name: '',      // Used for 'Other' or composed name
        sub_type: '',  // Specific to Coal/Jalwan
        category: 'Raw Material',
        quantity: '',
        unit: 'pcs',
        cost_per_unit: '',
        total_cost: '',
        min_stock: ''
    });

    const itemTypes = ['Coal', 'Jalwan', 'Bhusa', 'Diesel', 'Other'];

    // Handle Type Change logic
    const handleTypeChange = (type) => {
        let update = { type, category: 'Raw Material' };

        if (type === 'Diesel') {
            update.unit = 'liters';
            update.name = 'Diesel';
        } else if (type === 'Coal') {
            update.unit = 'tons';
        } else if (type === 'Jalwan' || type === 'Bhusa') {
            update.unit = 'tons'; // Default for fodder/fuel
            update.name = type;
        } else {
            update.unit = 'pcs';
            update.name = '';
        }

        setNewItem(prev => ({ ...prev, ...update }));
    };

    // Cost Synchronization Handlers
    const handleQuantityChange = (qty) => {
        const numQty = parseFloat(qty) || 0;
        const numCostPerUnit = parseFloat(newItem.cost_per_unit) || 0;
        setNewItem(prev => ({
            ...prev,
            quantity: qty,
            total_cost: (qty === '' || prev.cost_per_unit === '') ? '' : (numQty * numCostPerUnit).toFixed(2)
        }));
    };

    const handleUnitCostChange = (cost) => {
        const numUnitCost = parseFloat(cost) || 0;
        const numQty = parseFloat(newItem.quantity) || 0;
        setNewItem(prev => ({
            ...prev,
            cost_per_unit: cost,
            total_cost: (cost === '' || prev.quantity === '') ? '' : (numUnitCost * numQty).toFixed(2)
        }));
    };

    const handleTotalCostChange = (total) => {
        const numTotal = parseFloat(total) || 0;
        const numQty = parseFloat(newItem.quantity) || 0;
        const cost_per_unit = (numQty > 0 && total !== '')
            ? (numTotal / numQty).toFixed(2)
            : newItem.cost_per_unit;
        setNewItem(prev => ({ ...prev, total_cost: total, cost_per_unit }));
    };



    const handleAddItem = async (e) => {
        e.preventDefault();

        // Compose final name
        let finalName = newItem.name;
        if (newItem.type === 'Coal' && newItem.sub_type) {
            finalName = `Coal (${newItem.sub_type})`;
        } else if (newItem.type === 'Jalwan' && newItem.sub_type) {
            finalName = `Jalwan (${newItem.sub_type})`;
        } else if (newItem.type === 'Bhusa') {
            finalName = 'Bhusa';
        }

        const itemData = {
            ...newItem,
            name: finalName,
            quantity: parseFloat(newItem.quantity) || 0,
            cost_per_unit: parseFloat(newItem.cost_per_unit) || 0,
            min_stock: parseFloat(newItem.min_stock) || 0
        };

        // Remove total_cost from DB fields as it might be derived or handled separately 
        // depending on schema, but adding for completeness if table has it.
        if (newItem.total_cost) {
            itemData.total_cost = parseFloat(newItem.total_cost);
        }

        await addItem(itemData);

        setIsAddModalOpen(false);
        setNewItem({
            type: 'Other', name: '', sub_type: '', category: 'Raw Material',
            quantity: '', unit: 'pcs', cost_per_unit: '', total_cost: '', min_stock: ''
        });
    };

    const handleLoadDefaults = async () => {
        const defaultItems = [
            { name: 'Class I Bricks (No. 1)', category: 'Finished Goods', quantity: 0, unit: 'pcs', min_stock: 5000 },
            { name: 'Class II Bricks', category: 'Finished Goods', quantity: 0, unit: 'pcs', min_stock: 5000 },
            { name: 'Diesel', category: 'Raw Material', quantity: 0, unit: 'liters', min_stock: 100 },
            { name: 'Coal (Steam)', category: 'Raw Material', quantity: 0, unit: 'tons', min_stock: 10 }
        ];

        for (const item of defaultItems) {
            if (!inventory.some(existing => existing.name === item.name)) {
                await addItem(item);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
                <span className="ml-2 text-gray-500">Loading inventory...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Inventory Management</h2>
                    <p className="text-gray-500">Track raw materials and finished bricks.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleLoadDefaults}
                        className="flex items-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Load Standard Types
                    </button>
                    <button
                        onClick={() => {
                            setNewItem({
                                type: 'Other', name: '', sub_type: '', category: 'Raw Material',
                                quantity: '', unit: 'pcs', cost_per_unit: '', total_cost: '', min_stock: ''
                            });
                            setIsAddModalOpen(true);
                        }}
                        className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        Add New Item
                    </button>
                </div>
            </div>

            {/* Low Stock Alerts */}
            {getLowStockItems().length > 0 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <AlertTriangle className="h-5 w-5 text-yellow-400" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                                <span className="font-medium">Low Stock Warning:</span>
                                {' ' + getLowStockItems().map(i => i.name).join(', ')} are running low.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Inventory Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock Level</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost/Unit</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {inventory.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{item.name}</div>
                                        {item.quantity <= item.min_stock && (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                Low Stock
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${item.category === 'Raw Material' ? 'bg-blue-100 text-blue-800' :
                                                item.category === 'Finished Goods' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => updateStock(item.id, item.quantity - 1)}
                                                className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-red-500"
                                                title="Decrease"
                                            >
                                                <ArrowDown size={14} />
                                            </button>
                                            <span className="text-sm font-bold text-gray-900 w-16 text-center">{item.quantity}</span>
                                            <button
                                                onClick={() => updateStock(item.id, item.quantity + 1)}
                                                className="p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-green-500"
                                                title="Increase"
                                            >
                                                <ArrowUp size={14} />
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {item.unit}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        ₹{item.cost_per_unit || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">
                                        ₹{(item.total_cost || (item.quantity * (item.cost_per_unit || 0))).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex gap-2">

                                            <button
                                                onClick={() => deleteItem(item.id)}
                                                className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-full"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {inventory.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        <p className="mb-4">No items in inventory. Start by adding items.</p>
                    </div>
                )}
            </div>

            {/* Add Item Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Inventory Item</h3>
                        <form onSubmit={handleAddItem} className="space-y-4">

                            {/* Item Type Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Item Type</label>
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                    value={newItem.type}
                                    onChange={(e) => handleTypeChange(e.target.value)}
                                >
                                    {itemTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>

                            {/* Conditional Inputs based on Type */}
                            {newItem.type === 'Other' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Item Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.name}
                                        onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                        placeholder="e.g. Red Oxide"
                                    />
                                </div>
                            )}

                            {(newItem.type === 'Coal' || newItem.type === 'Jalwan') && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Type of {newItem.type}
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.sub_type}
                                        onChange={(e) => setNewItem({ ...newItem, sub_type: e.target.value })}
                                        placeholder={`e.g. ${newItem.type === 'Coal' ? 'Steam, Dust' : 'Mustard, Cotton'}`}
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Initial Quantity</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.quantity}
                                        onChange={(e) => handleQuantityChange(e.target.value)}
                                        placeholder="Qty"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Unit</label>
                                    <select
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.unit}
                                        onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                                        disabled={newItem.type === 'Diesel'}
                                    >
                                        {newItem.type === 'Diesel' ? (
                                            <option value="liters">liters</option>
                                        ) : ['Coal', 'Jalwan', 'Bhusa'].includes(newItem.type) ? (
                                            <>
                                                <option value="tons">tons</option>
                                                <option value="kg">kg</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="pcs">pcs</option>
                                                <option value="kg">kg</option>
                                                <option value="tons">tons</option>
                                                <option value="quintal">quintal</option>
                                                <option value="liters">liters</option>
                                                <option value="trucks">trucks</option>
                                            </>
                                        )}
                                    </select>
                                </div>
                            </div>

                            {/* Cost Inputs - Bi-directionally synchronized */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Cost per Unit (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.cost_per_unit}
                                        onChange={(e) => handleUnitCostChange(e.target.value)}
                                        placeholder="Rate"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Total Cost (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2"
                                        value={newItem.total_cost}
                                        onChange={(e) => handleTotalCostChange(e.target.value)}
                                        placeholder="Total"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Low Stock Alert (Min Qty)</label>
                                <input
                                    type="number"
                                    min="0"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm border p-2 text-red-600 font-medium"
                                    value={newItem.min_stock}
                                    onChange={(e) => setNewItem({ ...newItem, min_stock: e.target.value })}
                                    placeholder="Min Qty"
                                />
                            </div>



                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAddModalOpen(false);
                                    }}
                                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                                >
                                    Add Item
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
