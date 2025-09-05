import React, { useEffect, useMemo, useState } from 'react';
import { Plant } from '../types';
import { subscribeToDevices, Device } from '../services/deviceServices';

interface ReportsProps {
    plants: Plant[];
    loading: boolean;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        </div>
        <div className="p-4">{children}</div>
    </div>
);

const Reports: React.FC<ReportsProps> = ({ plants, loading }) => {
    const [devices, setDevices] = useState<Device[]>([]);

    useEffect(() => {
        const unsub = subscribeToDevices(setDevices);
        return () => unsub();
    }, []);

    const plantRows = useMemo(() => plants.map(p => ({
        name: p.name,
        light: p.light,
        wateringState: p.wateringState,
        roofState: p.roofState,
        nextWatering: p.nextWatering ? new Date(p.nextWatering).toLocaleString() : '-',
        device: p.deviceName || '-',
        slot: p.deviceSlot || '-'
    })), [plants]);

    const downloadCSV = (rows: any[], filename: string) => {
        const headers = Object.keys(rows[0] || {});
        const csv = [headers.join(','), ...rows.map(r => headers.map(h => JSON.stringify((r as any)[h] ?? '')).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            <Section title="Plants Summary">
                {loading ? (
                    <p className="text-sm text-gray-600">Loading...</p>
                ) : plants.length === 0 ? (
                    <p className="text-sm text-gray-600">No plants.</p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Light</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Watering</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roof</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Watering</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slot</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {plantRows.map((r, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="px-3 py-2 text-sm text-gray-900">{r.name}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.light}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.wateringState}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.roofState}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.nextWatering}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.device}</td>
                                            <td className="px-3 py-2 text-sm text-gray-700">{r.slot}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-3">
                            <button onClick={() => downloadCSV(plantRows, 'plants_report.csv')} className="px-3 py-1.5 text-xs rounded-md bg-green-600 text-white hover:bg-green-700">Download CSV</button>
                        </div>
                    </>
                )}
            </Section>

            <Section title="Devices Summary">
                {devices.length === 0 ? (
                    <p className="text-sm text-gray-600">No devices.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device</th>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slots</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {devices.map((d) => (
                                    <tr key={d.name} className="hover:bg-gray-50">
                                        <td className="px-3 py-2 text-sm text-gray-900">{d.name}</td>
                                        <td className="px-3 py-2 text-sm text-gray-700">{Object.keys(d.slots || {}).length}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Section>
        </div>
    );
};

export default Reports;
