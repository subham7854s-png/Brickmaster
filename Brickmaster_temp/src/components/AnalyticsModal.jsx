import React from 'react';
import { X, BarChart2, Calendar } from 'lucide-react';

const AnalyticsModal = ({
    isOpen,
    onClose,
    title,
    data = [], // [{ label: 'Mon', value: 100, fullDate: '...' }]
    type = 'currency', // 'currency' | 'count'
    period, // '7days' | '6months'
    onPeriodChange
}) => {
    if (!isOpen) return null;

    const maxValue = Math.max(...data.map(d => d.value), 1);
    const totalValue = data.reduce((acc, curr) => acc + curr.value, 0);

    const formatValue = (val) => {
        if (type === 'currency') return `₹${val.toLocaleString()}`;
        return val.toLocaleString();
    };

    return (

        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                            <BarChart2 size={24} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                            <p className="text-sm text-gray-500">
                                Total: <span className="font-bold text-gray-900">{formatValue(totalValue)}</span>
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                        aria-label="Close"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="p-6 overflow-y-auto">
                    {/* Period Switcher */}
                    <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
                        <button
                            onClick={() => onPeriodChange('7days')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${period === '7days' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Last 7 Days
                        </button>
                        <button
                            onClick={() => onPeriodChange('6months')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${period === '6months' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Last 6 Months
                        </button>
                    </div>

                    {totalValue === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 mb-8">
                            <BarChart2 size={48} className="mb-2 opacity-20" />
                            <p className="font-medium">No data found for this period</p>
                        </div>
                    ) : (
                        <>
                            {/* Chart Area */}
                            <div className="mb-8">
                                <div className="h-64 flex items-end justify-between gap-2 border-b border-gray-200 pb-2 px-2 relative">
                                    {/* Y-axis guide lines (optional styling) */}
                                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                                        <div className="w-full border-t border-gray-900"></div>
                                        <div className="w-full border-t border-gray-900"></div>
                                        <div className="w-full border-t border-gray-900"></div>
                                        <div className="w-full border-t border-gray-900"></div>
                                    </div>

                                    {data.map((item, index) => {
                                        const heightPercentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
                                        return (
                                            <div key={index} className="flex flex-col items-center justify-end w-full h-full group relative z-10">
                                                {/* Value Label (Always Visible) */}
                                                <span className="text-[10px] sm:text-xs font-bold text-gray-700 mb-1">
                                                    {item.value > 0 ? formatValue(item.value) : ''}
                                                </span>

                                                {/* Bar */}
                                                <div
                                                    className={`w-full max-w-[40%] rounded-t-md transition-all duration-500 relative group ${period === '7days' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-purple-500 hover:bg-purple-600'
                                                        }`}
                                                    style={{ height: `${Math.max(heightPercentage, 2)}%` }}
                                                >
                                                    {/* Tooltip */}
                                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-20 shadow-lg">
                                                        <div className="font-bold">{item.fullLabel || item.label}</div>
                                                        <div>{formatValue(item.value)}</div>
                                                    </div>
                                                </div>

                                                {/* Axis Label */}
                                                <div className="text-xs text-gray-500 mt-2 font-medium truncate w-full text-center">
                                                    {item.label}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Data Table */}
                            <div className="border rounded-lg overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date / Period</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Value</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {[...data].reverse().map((item, index) => (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-6 py-3 text-sm text-gray-900 font-medium">
                                                    {item.fullLabel || item.label}
                                                </td>
                                                <td className="px-6 py-3 text-sm text-gray-900 text-right font-bold">
                                                    {formatValue(item.value)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium shadow-sm"
                    >
                        Close
                    </button>
                </div>
            </div >
        </div >
    );
};

export default AnalyticsModal;
