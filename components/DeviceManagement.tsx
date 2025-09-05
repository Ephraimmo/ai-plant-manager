import React, { useEffect, useMemo, useState } from 'react';
import { createDeviceWithSlots, Device, DeviceSlot, subscribeToDevices, updateDeviceSlot } from '../services/deviceServices';

const DeviceManagement: React.FC = () => {
    const [devices, setDevices] = useState<Device[]>([]);
    const [name, setName] = useState('');
    const [slots, setSlots] = useState<number>(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const unsub = subscribeToDevices(setDevices);
        return () => unsub();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError(null);
            await createDeviceWithSlots(name, slots);
            setName('');
            setSlots(1);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSlot = async (deviceName: string, slotKey: string, updates: Partial<DeviceSlot>) => {
        try {
            await updateDeviceSlot(deviceName, slotKey, updates);
        } catch (err) {
            setError('Failed to update slot');
        }
    };

    return (
        <div className="space-y-8">
            {/* Create device */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"/></svg>
                        </div>
                        <h2 className="text-lg font-semibold text-gray-800">Add New Device</h2>
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                </div>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Device Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Greenhouse-1"
                            className="block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Number of Slots</label>
                        <input
                            type="number"
                            min={1}
                            value={slots}
                            onChange={(e) => setSlots(Math.max(1, parseInt(e.target.value || '1', 10)))}
                            className="block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
                            required
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-60"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
                            {loading ? 'Saving...' : 'Create Device'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Devices list */}
            <div className="space-y-5">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-800">Devices</h2>
                    <span className="text-xs text-gray-500">{devices.length} total</span>
                </div>

                {devices.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center bg-white text-gray-600">No devices yet. Add your first device above.</div>
                ) : (
                    <div className="grid grid-cols-1 gap-6">
                        {devices.map((device) => (
                            <div key={device.name} className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                                <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-md bg-green-100 text-green-700 flex items-center justify-center">
                                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18"/></svg>
                                        </div>
                                        <div className="font-medium text-gray-900">{device.name}</div>
                                    </div>
                                    <div className="text-xs text-gray-500">{Object.keys(device.slots || {}).length} slots</div>
                                </div>
                                <div className="p-4">
                                    <div className="overflow-x-auto rounded-md border border-gray-200">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-gray-50 sticky top-0">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Slot</th>
                                                    <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Soil Sensor</th>
                                                    <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Water Flow</th>
                                                    <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Roof Motor</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-100">
                                                {Object.entries(device.slots || {}).map(([slotKey, slotVal], idx) => (
                                                    <tr key={slotKey} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                        <td className="px-3 py-2 text-sm font-medium text-gray-900">{slotKey}</td>
                                                        <td className="px-3 py-2 text-sm text-gray-700">
                                                            <input
                                                                type="number"
                                                                value={slotVal.soilSensor}
                                                                onChange={(e) => handleUpdateSlot(device.name, slotKey, { soilSensor: parseFloat(e.target.value || '0') })}
                                                                className="w-28 px-2 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-gray-50"
                                                            />
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-700">
                                                            <label className="inline-flex items-center gap-2 select-none">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={slotVal.waterFlow}
                                                                    onChange={(e) => handleUpdateSlot(device.name, slotKey, { waterFlow: e.target.checked })}
                                                                    className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                                                />
                                                                <span className="text-gray-700">{slotVal.waterFlow ? 'Enabled' : 'Disabled'}</span>
                                                            </label>
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-700">
                                                            <label className="inline-flex items-center gap-2 select-none">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={slotVal.roofMotorControl}
                                                                    onChange={(e) => handleUpdateSlot(device.name, slotKey, { roofMotorControl: e.target.checked })}
                                                                    className="h-4 w-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                                                />
                                                                <span className="text-gray-700">{slotVal.roofMotorControl ? 'Enabled' : 'Disabled'}</span>
                                                            </label>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeviceManagement;
