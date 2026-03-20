import React, { useState, useMemo } from 'react';
import { useSales } from '../context/SalesContext';
import { useGlobalDate } from '../context/GlobalDateContext';
import { Plus, ShoppingCart, CheckCircle, Clock, Truck, Loader2, Pencil, Trash2 } from 'lucide-react';
import SalesOrderModal from '../components/SalesOrderModal';

const Sales = () => {
    const { orders, loading, addOrder, updateOrderStatus, updateSale, deleteSale } = useSales();
    const { globalDate: selectedDate } = useGlobalDate();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingOrder, setEditingOrder] = useState(null);

    // Optimized: Memoize derived data
    const dailyOrders = useMemo(() =>
        orders.filter(o => o.order_date && o.order_date.startsWith(selectedDate)),
        [orders, selectedDate]);

    const dailyRevenue = useMemo(() =>
        dailyOrders.reduce((acc, curr) => acc + (parseFloat(curr.total_amount) || 0), 0),
        [dailyOrders]);

    const handleEdit = (order) => {
        setEditingOrder(order);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingOrder(null);
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (formData) => {
        if (editingOrder) {
            await updateSale(editingOrder.id, formData);
        } else {
            await addOrder(formData);
        }
        setIsModalOpen(false);
        setEditingOrder(null);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-700';
            case 'Dispatched': return 'bg-blue-100 text-blue-700';
            case 'Delivered': return 'bg-green-100 text-green-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    if (loading) return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
        </div>
    );

    const initialFormState = editingOrder || {
        customer_name: '',
        address: '',
        order_date: selectedDate,
        total_amount: 0,
        items: [{ item_name: '', quantity: '', rate: '' }]
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Sales Orders</h2>
                    <p className="text-gray-500">Manage customer orders and dispatch.</p>
                </div>
                <div className="flex gap-2">
                    <div className="px-3 py-2 bg-gray-100 rounded-lg text-sm font-medium text-gray-600 border border-gray-200">
                        Viewing: {selectedDate}
                    </div>
                    <button
                        onClick={handleCreate}
                        className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Plus size={20} className="mr-2" />
                        New Order
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                        <ShoppingCart className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Daily Orders</h3>
                        <p className="text-2xl font-bold text-gray-900">{dailyOrders.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-yellow-50 text-yellow-600 mr-4">
                        <Clock className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Daily Pending</h3>
                        <p className="text-2xl font-bold text-gray-900">{dailyOrders.filter(o => o.status === 'Pending').length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
                    <div className="p-3 rounded-full bg-green-50 text-green-600 mr-4">
                        <CheckCircle className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-gray-500 text-sm font-medium">Revenue ({selectedDate})</h3>
                        <p className="text-2xl font-bold text-gray-900">
                            ₹{dailyRevenue.toLocaleString()}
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Address</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brick Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {dailyOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {order.order_date}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{order.customer_name}</div>
                                        <div className="text-xs text-gray-500">
                                            {Array.isArray(order.items) ? order.items.length : 0} items
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {order.address || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {Array.isArray(order.items) && order.items.length > 0 ? (
                                            <div className="flex flex-col">
                                                {order.items.map((item, idx) => (
                                                    <span key={idx} className="text-xs">{item.item_name} (x{item.quantity})</span>
                                                ))}
                                            </div>
                                        ) : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                        ₹{parseFloat(order.total_amount || 0).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex gap-2 items-center">
                                            {order.status === 'Pending' && (
                                                <>
                                                    <button
                                                        onClick={() => updateOrderStatus(order.id, 'Dispatched')}
                                                        className="text-blue-600 hover:text-blue-900 flex items-center mr-2"
                                                        title="Mark Dispatched"
                                                    >
                                                        <Truck size={16} className="mr-1" /> Dispatch
                                                    </button>
                                                    <button
                                                        onClick={() => handleEdit(order)}
                                                        className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-50 rounded-full"
                                                        title="Edit"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (window.confirm('Delete this order?')) {
                                                                deleteSale(order.id);
                                                            }
                                                        }}
                                                        className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded-full"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </>
                                            )}
                                            {order.status === 'Dispatched' && (
                                                <button
                                                    onClick={() => updateOrderStatus(order.id, 'Delivered')}
                                                    className="text-green-600 hover:text-green-900 flex items-center"
                                                >
                                                    <CheckCircle size={16} className="mr-1" /> Complete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {dailyOrders.length === 0 && (
                    <div className="p-12 text-center text-gray-500">
                        No orders found for {selectedDate}.
                    </div>
                )}
            </div>

            <SalesOrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={initialFormState}
                onSubmit={handleFormSubmit}
                title={editingOrder ? 'Edit Sales Order' : 'New Sales Order'}
                submitLabel={editingOrder ? 'Update Order' : 'Place Order'}
            />
        </div>
    );
};

export default Sales;

