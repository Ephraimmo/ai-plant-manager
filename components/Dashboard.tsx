import React, { useEffect, useState } from 'react';
import { Plant } from '../types';
import { subscribeToDevices, Device } from '../services/deviceServices';

interface DashboardProps {
    plants: Plant[];
    loading: boolean;
}

const StatCard: React.FC<{ label: string; value: React.ReactNode; className?: string }> = ({ label, value, className }) => (
    <div className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm ${className || ''}`}>
        <div className="text-sm text-gray-500">{label}</div>
        <div className="mt-1 text-2xl font-semibold text-gray-900">{value}</div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ plants, loading }) => {
    const [devicesCount, setDevicesCount] = useState<number>(0);

    useEffect(() => {
        const unsub = subscribeToDevices((devices: Device[]) => setDevicesCount(devices.length));
        return () => unsub();
    }, []);

    const totalPlants = plants.length;
    const ready = plants.filter(p => p.wateringState === 'ready').length;
    const watering = plants.filter(p => p.wateringState === 'watering').length;
    const waiting = plants.filter(p => p.wateringState === 'waiting').length;
    const roofsOpen = plants.filter(p => p.roofState === 'open').length;

    const recent = plants.slice(-5).reverse();

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard label="Total Plants" value={loading ? '...' : totalPlants} />
                <StatCard label="Ready to Water" value={ready} />
                <StatCard label="Watering" value={watering} />
                <StatCard label="Waiting" value={waiting} />
                <StatCard label="Roofs Open" value={roofsOpen} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-800">Recent Plants</h3>
                        <span className="text-xs text-gray-500">Latest 5</span>
                    </div>
                    <div className="p-4">
                        {recent.length === 0 ? (
                            <p className="text-sm text-gray-600">No plants yet.</p>
                        ) : (
                            <ul className="divide-y divide-gray-200">
                                {recent.map(p => (
                                    <li key={p.id} className="py-2 flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">{p.name}</div>
                                            <div className="text-xs text-gray-500">{p.light}</div>
                                        </div>
                                        <div className="text-xs">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs ${p.wateringState === 'ready' ? 'bg-green-50 text-green-700 border-green-200' : p.wateringState === 'watering' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>{p.wateringState}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
                    <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-800">Devices</h3>
                        <span className="text-xs text-gray-500">Count</span>
                    </div>
                    <div className="p-4">
                        <div className="text-3xl font-semibold text-gray-900">{devicesCount}</div>
                        <p className="mt-1 text-xs text-gray-500">Connected device profiles</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
