import React from 'react';
import { useLabor } from '../context/LaborContext';

const DebugLabor = () => {
    const { laborers, attendance } = useLabor();

    // Find attendance records where laborer is missing from laborers list
    const orphanedAttendance = attendance.filter(a => !laborers.find(l => l.id === a.laborer_id));

    return (
        <div className="p-8 space-y-8">
            <h1 className="text-2xl font-bold">Debug Labor Data</h1>

            <section>
                <h2 className="text-xl font-bold text-red-600">Orphaned Attendance Records (Deleted Workers?)</h2>
                <p className="text-sm text-gray-500 mb-4">These are attendance records where the worker ID does not exist in the laborers list (active or inactive).</p>

                {orphanedAttendance.length > 0 ? (
                    <table className="min-w-full border">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="border p-2">Date</th>
                                <th className="border p-2">Laborer ID</th>
                                <th className="border p-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orphanedAttendance.map(a => (
                                <tr key={a.id}>
                                    <td className="border p-2">{a.date}</td>
                                    <td className="border p-2 font-mono text-xs">{a.laborer_id}</td>
                                    <td className="border p-2">{a.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="text-green-600 font-bold">No orphaned records found. All attendance records link to a known laborer.</p>
                )}
            </section>

            <section>
                <h2 className="text-xl font-bold text-blue-600">All Laborers (Raw Data)</h2>
                <table className="min-w-full border">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border p-2">ID</th>
                            <th className="border p-2">Name</th>
                            <th className="border p-2">Is Active?</th>
                        </tr>
                    </thead>
                    <tbody>
                        {laborers.map(l => (
                            <tr key={l.id} className={l.is_active === false ? 'bg-red-50' : ''}>
                                <td className="border p-2 font-mono text-xs">{l.id}</td>
                                <td className="border p-2">{l.name}</td>
                                <td className="border p-2">{l.is_active === false ? 'FALSE (Soft Deleted)' : 'TRUE'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
};

export default DebugLabor;
