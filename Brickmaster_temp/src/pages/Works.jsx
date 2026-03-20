import React, { useState } from 'react';
import Pathai from './Pathai';
import Transport from './Transport';
import Kachi from './Kachi';
import FireMan from './FireMan';
import Nikashi from './Nikashi';
import { Hammer, Truck, Flame, Package, ArrowUpCircle } from 'lucide-react';

const Works = () => {
    const [subTab, setSubTab] = useState('pathai');

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Works Management</h2>
                    <p className="text-gray-500">Manage daily labor production, transport, and kiln work.</p>
                </div>
            </div>

            {/* Scrollable Tabs */}
            <div className="flex overflow-x-auto space-x-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                <button
                    onClick={() => setSubTab('pathai')}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${subTab === 'pathai' ? 'bg-orange-100 text-orange-800' : 'bg-white border text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Hammer size={18} />
                    Pathai (Molding)
                </button>
                <button
                    onClick={() => setSubTab('kachi')}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${subTab === 'kachi' ? 'bg-amber-100 text-amber-800' : 'bg-white border text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <ArrowUpCircle size={18} />
                    Kachi (Loading)
                </button>
                <button
                    onClick={() => setSubTab('fireman')}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${subTab === 'fireman' ? 'bg-red-100 text-red-800' : 'bg-white border text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Flame size={18} />
                    Fire Man
                </button>
                <button
                    onClick={() => setSubTab('nikashi')}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${subTab === 'nikashi' ? 'bg-blue-100 text-blue-800' : 'bg-white border text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Package size={18} />
                    Nikashi (Unloading)
                </button>
                <button
                    onClick={() => setSubTab('transport')}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${subTab === 'transport' ? 'bg-indigo-100 text-indigo-800' : 'bg-white border text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <Truck size={18} />
                    Gaadi Wala
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-1 min-h-[500px]">
                {subTab === 'pathai' && <Pathai />}
                {subTab === 'transport' && <Transport />}
                {subTab === 'kachi' && <Kachi />}
                {subTab === 'fireman' && <FireMan />}
                {subTab === 'nikashi' && <Nikashi />}
            </div>
        </div>
    );
};

export default Works;
