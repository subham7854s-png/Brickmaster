import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';

const SalesOrderModal = ({
    isOpen,
    onClose,
    initialData,
    onSubmit,
    title,
    submitLabel
}) => {
    const [orderData, setOrderData] = useState(initialData);

    useEffect(() => {
        setOrderData(initialData);
    }, [initialData]);

    const calculateTotal = (items) => {
        return items.reduce((acc, curr) => acc + (curr.quantity * curr.rate), 0);
    };

    const finishedGoods = ['Brick No. 1', 'Brick No. 2', 'Brick No. 3', 'Super Brick', 'Picket', 'Kala-Pati', 'Tukara'];

    const handleAddItemRow = () => {
        setOrderData(prev => ({
            ...prev,
            items: [...(prev.items || []), { item_name: '', quantity: '', rate: '' }]
        }));
    };

    const handleItemChange = (index, field, value) => {
        const updatedItems = [...(orderData.items || [])];
        updatedItems[index] = { ...updatedItems[index], [field]: value };

        // Calculate total using numeric values, but keep strings in state
        const itemsForCalc = updatedItems.map(item => ({
            quantity: parseFloat(item.quantity) || 0,
            rate: parseFloat(item.rate) || 0
        }));
        const newTotal = calculateTotal(itemsForCalc);

        setOrderData(prev => ({ ...prev, items: updatedItems, total_amount: newTotal }));
    };

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        // Final numeric conversion before submit
        const finalData = {
            ...orderData,
            total_amount: parseFloat(orderData.total_amount) || 0,
            items: orderData.items.map(item => ({
                ...item,
                quantity: parseFloat(item.quantity) || 0,
                rate: parseFloat(item.rate) || 0
            }))
        };

        setIsSubmitting(true);
        try {
            await onSubmit(finalData);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 my-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{title}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                            <input
                                type="text"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                                value={orderData.customer_name}
                                onChange={e => setOrderData({ ...orderData, customer_name: e.target.value })}
                                placeholder="Enter name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Order Date</label>
                            <input
                                type="date"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 bg-gray-100 text-gray-500 cursor-not-allowed"
                                value={orderData.order_date}
                                readOnly
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Delivery Address</label>
                        <textarea
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm"
                            rows="2"
                            value={orderData.address || ''}
                            onChange={e => setOrderData({ ...orderData, address: e.target.value })}
                            placeholder="Enter full address"
                        />
                    </div>

                    <div className="border-t border-b border-gray-100 py-4">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="text-sm font-semibold text-gray-700">Order Items</h4>
                            <button
                                type="button"
                                onClick={handleAddItemRow}
                                className="text-orange-600 text-sm hover:underline"
                            >
                                + Add Row
                            </button>
                        </div>
                        <div className="grid grid-cols-12 gap-2 mb-2 text-xs font-medium text-gray-500 uppercase">
                            <div className="col-span-5">Brick Type</div>
                            <div className="col-span-3">Qty</div>
                            <div className="col-span-3">Rate (₹)</div>
                            <div className="col-span-1 text-center">Total</div>
                        </div>
                        {(orderData.items || []).map((item, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 mb-2">
                                <div className="col-span-5">
                                    <select
                                        className="w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm"
                                        value={item.item_name}
                                        onChange={(e) => handleItemChange(index, 'item_name', e.target.value)}
                                    >
                                        <option disabled value="">Select Type</option>
                                        {finishedGoods.map(name => <option key={name}>{name}</option>)}
                                    </select>
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="number"
                                        placeholder="0"
                                        className="w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm"
                                        value={item.quantity}
                                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        className="w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm"
                                        value={item.rate}
                                        onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-1 flex items-center justify-center font-bold text-gray-700 text-sm">
                                    {(item.quantity && item.rate) ? ((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0)).toLocaleString() : '-'}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                        <span className="font-medium text-gray-700">Total Amount:</span>
                        <span className="text-xl font-bold text-orange-600">
                            {orderData.total_amount > 0 ? `₹${(orderData.total_amount || 0).toLocaleString()}` : '-'}
                        </span>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex justify-center items-center"
                        >
                            {isSubmitting ? 'Processing...' : submitLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SalesOrderModal;
