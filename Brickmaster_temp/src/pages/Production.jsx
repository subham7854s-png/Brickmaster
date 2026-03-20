import React, { useState } from 'react';
import Pathai from './Pathai';
import Kachi from './Kachi';
import FireMan from './FireMan';
import Nikashi from './Nikashi';
import Transport from './Transport';
import { Hammer, Truck, Flame, Package, LayoutGrid } from 'lucide-react';

const Production = () => {
    const [activeTab, setActiveTab] = useState('pathai');

    const tabs = [
        { id: 'pathai', label: 'Pathai (Moulding)', icon: Hammer, color: 'text-blue-600', bg: 'bg-blue-50' },
        { id: 'kachi', label: 'Kachi (Loading)', icon: Truck, color: 'text-orange-600', bg: 'bg-orange-50' },
        { id: 'fireman', label: 'Fire Man (Firing)', icon: Flame, color: 'text-red-600', bg: 'bg-red-50' },
        { id: 'nikashi', label: 'Nikashi (Unloading)', icon: Package, color: 'text-green-600', bg: 'bg-green-50' },
        { id: 'transport', label: 'Gaadi Wala', icon: LayoutGrid, color: 'text-purple-600', bg: 'bg-purple-50' },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'pathai': return <Pathai />;
            case 'kachi': return <Kachi />;
            case 'fireman': return <FireMan />;
            case 'nikashi': return <Nikashi />;
            case 'transport': return <Transport />;
            default: return <Pathai />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Production Management</h2>
                    <p className="text-gray-500">Manage the complete brick manufacturing lifecycle.</p>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 overflow-x-auto">
                <div className="flex space-x-1 min-w-max">
                    {tabs.map(tab => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                                    ${isActive
                                        ? `${tab.bg} ${tab.color} shadow-sm ring-1 ring-black/5`
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                                `}
                            >
                                <tab.icon size={18} className={`mr-2 ${isActive ? tab.color : 'text-gray-400'}`} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content Area */}
            <div className="mt-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default Production;
