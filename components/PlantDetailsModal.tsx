import React, { useState, useEffect } from 'react';
import { Plant } from '../types';
import { formatWateringSchedule } from '../utils/formatting';
import { formatTimeLeft, getLightHoursToMilliseconds } from '../utils/dateUtils';
import WateringCycleButton from './WateringCycleButton';
import { subscribeToDeviceSlotValues, DeviceSlot } from '../services/deviceServices';
import { updatePlant } from '../services/plantServices';

interface PlantDetailsModalProps {
    plant: Plant | null;
    onClose: () => void;
    onToggleRoof: (id: string) => void;
    onRoofCycleComplete: (id: string) => void;
    onWateringAction: (id: string) => void;
    onCountdownComplete: (id: string) => void;
}

const DetailItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
    <div className="group">
        <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">{label}</label>
        <div className="p-3 min-h-[40px] bg-gray-50 rounded-lg text-gray-800 text-sm break-words border border-gray-200 group-hover:border-gray-300 transition-all duration-200">
            {value || '...'}
        </div>
    </div>
);


const PlantDetailsModal: React.FC<PlantDetailsModalProps> = ({ plant, onClose, onToggleRoof, onRoofCycleComplete, onWateringAction, onCountdownComplete }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [roofTimeLeft, setRoofTimeLeft] = useState<string>('');
    const [wateringTimeLeft, setWateringTimeLeft] = useState('');
    const [slotLive, setSlotLive] = useState<DeviceSlot | null>(null);
    const [savingAuto, setSavingAuto] = useState(false);

    // Subscribe to device slot values if plant is linked
    useEffect(() => {
        if (!plant?.deviceName || !plant?.deviceSlot) { setSlotLive(null); return; }
        const unsub = subscribeToDeviceSlotValues(plant.deviceName, plant.deviceSlot, setSlotLive);
        return () => unsub();
    }, [plant?.deviceName, plant?.deviceSlot]);

    const toggleAutoAgent = async () => {
        if (!plant) return;
        try {
            setSavingAuto(true);
            await updatePlant(plant.id, { autoAgentmode: !(plant.autoAgentmode ?? false) } as Partial<Plant>);
        } catch (e) {
            // noop
        } finally {
            setSavingAuto(false);
        }
    };

    useEffect(() => {
        if (plant?.roofState !== 'open') {
            setRoofTimeLeft('');
            return;
        }

        // If paused, show the remaining time based on roofPausedRemainingMs without ticking
        if (plant?.pauseroofopenuntil) {
            const remaining = (plant as any).roofPausedRemainingMs as number | undefined;
            if (remaining && remaining > 0) {
                const syntheticCloseIso = new Date(Date.now() + remaining).toISOString();
                setRoofTimeLeft(formatTimeLeft(syntheticCloseIso));
            } else if (plant?.roofOpenUntil) {
                setRoofTimeLeft(formatTimeLeft(plant.roofOpenUntil));
            } else {
                setRoofTimeLeft('');
            }
            return; // do not start interval when paused
        }

        if (!plant?.roofOpenUntil) {
            setRoofTimeLeft('');
            return;
        }

        const interval = setInterval(() => {
            const roofCloseDate = new Date(plant.roofOpenUntil!);
            const now = new Date();
            
            if (now >= roofCloseDate) {
                clearInterval(interval);
                onRoofCycleComplete(plant.id);
            } else {
                setRoofTimeLeft(formatTimeLeft(plant.roofOpenUntil!));
            }
        }, 1000);

        // Set initial value immediately
        setRoofTimeLeft(formatTimeLeft(plant.roofOpenUntil!));
        
        // Log the light requirements for debugging
        console.log('Plant light requirements:', plant.light);
        console.log('Roof will close at:', plant.roofOpenUntil);

        return () => clearInterval(interval);
    }, [plant?.roofState, plant?.roofOpenUntil, plant?.pauseroofopenuntil, (plant as any)?.roofPausedRemainingMs, plant?.id, onRoofCycleComplete]);

    // Watering countdown effect
    useEffect(() => {
        if (plant?.wateringState !== 'waiting' || !plant?.nextWatering) {
            setWateringTimeLeft('');
            return;
        }

        const interval = setInterval(() => {
            const nextWateringDate = new Date(plant.nextWatering!);
            const now = new Date();
            
            if (now >= nextWateringDate) {
                clearInterval(interval);
                onCountdownComplete(plant.id);
            } else {
                setWateringTimeLeft(formatTimeLeft(plant.nextWatering!));
            }
        }, 1000);

        // Set initial value immediately
        setWateringTimeLeft(formatTimeLeft(plant.nextWatering!));

        return () => clearInterval(interval);
    }, [plant?.wateringState, plant?.nextWatering, plant?.id, onCountdownComplete]);

    // Update local state when plant data changes (for real-time updates)
    useEffect(() => {
        if (plant?.wateringState === 'waiting' && plant?.nextWatering) {
            setWateringTimeLeft(formatTimeLeft(plant.nextWatering));
        } else {
            setWateringTimeLeft('');
        }

        if (plant?.roofState === 'open' && plant?.roofOpenUntil) {
            setRoofTimeLeft(formatTimeLeft(plant.roofOpenUntil));
        } else {
            setRoofTimeLeft('');
        }
    }, [plant?.wateringState, plant?.nextWatering, plant?.roofState, plant?.roofOpenUntil]);

    if (!plant) {
        return null;
    }

    const isAutoOn = !!plant.autoAgentmode;

    return (
        <div 
            className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-2 sm:p-4 z-50 transition-all duration-300"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 sm:p-6 lg:p-8">
                    {/* Header Section */}
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-emerald-700 bg-clip-text text-transparent" id="modal-title">
                                        {plant.name}
                                    </h2>
                                    <p className="text-gray-500 text-sm">Plant Care Details</p>
                                </div>
                            </div>

                            {/* Status Badges */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium ${
                                    plant.roofState === 'open' 
                                        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' 
                                        : 'bg-gray-100 text-gray-700 border border-gray-200'
                                }`}>
                                    <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                    {plant.roofState === 'open' ? `Roof Open (${roofTimeLeft})` : 'Roof Closed'}
                                </span>
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium ${
                                    plant.wateringState === 'ready' 
                                        ? 'bg-green-100 text-green-800 border border-green-200' 
                                        : plant.wateringState === 'watering' 
                                        ? 'bg-blue-100 text-blue-800 border border-blue-200 animate-pulse' 
                                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                }`}>
                                    <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                    </svg>
                                    {plant.wateringState === 'ready' ? 'Ready to Water' : 
                                     plant.wateringState === 'watering' ? 'Watering...' : 
                                     plant.wateringState === 'waiting' && plant.nextWatering ? 
                                     `Waiting (${wateringTimeLeft})` : 'Waiting'}
                                </span>

                                {/* Auto Agent toggle */}
                                <button
                                    onClick={toggleAutoAgent}
                                    className={`ml-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${isAutoOn ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                                    disabled={savingAuto}
                                >
                                    <span className={`inline-flex h-4 w-8 items-center rounded-full transition ${isAutoOn ? 'bg-white/20' : 'bg-gray-200'}`}>
                                        <span className={`h-3.5 w-3.5 bg-white rounded-full shadow transform transition ${isAutoOn ? 'translate-x-4' : 'translate-x-1'}`}></span>
                                    </span>
                                    {isAutoOn ? 'Auto Agent: ON' : 'Auto Agent: OFF'}
                                </button>
                            </div>
                        </div>
                        
                        <button 
                            onClick={onClose} 
                            className="ml-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all duration-200"
                        >
                            <span className="sr-only">Close</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    
                    {/* Care Details Section */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-7.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            Care Requirements
                        </h3>
                        <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                            <DetailItem label="Light Requirements" value={plant.light} />
                            <DetailItem label="Ideal Temperature" value={plant.temperature} />
                            <DetailItem label="Ideal Humidity" value={plant.humidity} />
                            <DetailItem label="Ideal Soil Condition" value={plant.soilStatus} />
                            <div className="md:col-span-2">
                                <DetailItem 
                                    label="Watering Schedule" 
                                    value={
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm font-medium text-gray-800">{formatWateringSchedule(plant.watering)}</span>
                                            <span className="text-xs text-gray-500">
                                                ({plant.watering === 1 ? 'once per week' : `${plant.watering} times per week`})
                                            </span>
                                        </div>
                                    } 
                                />
                            </div>
                        </dl>
                    </div>

                    {/* Status Cards Section */}
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Watering Status Card */}
                        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-semibold text-blue-800 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                            Watering Status
                                </h4>
                                <div className={`w-2 h-2 rounded-full ${
                                    plant.wateringState === 'ready' ? 'bg-green-500' :
                                    plant.wateringState === 'watering' ? 'bg-blue-500 animate-pulse' :
                                    'bg-yellow-500'
                                }`}></div>
                            </div>
                            
                            <div className="space-y-2">
                                    {plant.wateringState === 'ready' && (
                                    <div className="text-center">
                                        <p className="text-xs text-green-700 font-medium">Ready for watering</p>
                                        <WateringCycleButton
                                            plant={plant}
                                            onWateringAction={onWateringAction}
                                            onCountdownComplete={onCountdownComplete}
                                            className="mt-2"
                                            disabled={isAutoOn}
                                        />
                                        {isAutoOn && <p className="mt-1 text-[11px] text-gray-500">Disabled while Auto Agent is ON</p>}
                                        </div>
                                    )}
                                    
                                    {plant.wateringState === 'watering' && (
                                    <div className="text-center">
                                        <p className="text-xs text-blue-700 font-medium">Watering in progress</p>
                                        <WateringCycleButton
                                            plant={plant}
                                            onWateringAction={onWateringAction}
                                            onCountdownComplete={onCountdownComplete}
                                            className="mt-2"
                                            disabled={isAutoOn}
                                        />
                                        {isAutoOn && <p className="mt-1 text-[11px] text-gray-500">Disabled while Auto Agent is ON</p>}
                                        </div>
                                    )}
                                    
                                    {plant.wateringState === 'waiting' && plant.nextWatering && (
                                    <div className="text-center">
                                        <p className="text-xs text-yellow-700 font-medium mb-1">Next watering in:</p>
                                        <div className="font-mono text-sm font-bold text-yellow-800 bg-yellow-100 px-2 py-1 rounded">
                                                    {wateringTimeLeft || formatTimeLeft(plant.nextWatering)}
                                        </div>
                                        {plant.lastWatered && (
                                            <p className="text-xs text-gray-500 mt-1">
                                                Last: {new Date(plant.lastWatered).toLocaleDateString()}
                                                </p>
                                        )}
                                        </div>
                                    )}
                            </div>
                                </div>
                                
                        {/* Roof Status Card */}
                        <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-semibold text-orange-800 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h2a2 2 0 012 2v6H8V5z" />
                                            </svg>
                                    Roof Status
                                </h4>
                                <div className={`w-2 h-2 rounded-full ${
                                    plant.roofState === 'open' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                                }`}></div>
                            </div>
                            
                            <div className="space-y-2">
                                {plant.roofState === 'closed' && (
                                    <div className="text-center">
                                        <p className="text-xs text-gray-700 font-medium">Roof is closed</p>
                                        <button
                                            type="button"
                                            onClick={() => onToggleRoof(plant.id)}
                                            disabled={isAutoOn}
                                            className={`mt-2 inline-flex items-center px-3 py-1.5 border text-xs font-medium rounded-md shadow-sm transition-all duration-200 ${isAutoOn ? 'bg-gray-200 text-gray-500 cursor-not-allowed border-gray-200' : 'text-white bg-orange-600 hover:bg-orange-700 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500'}`}
                                        >
                                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </svg>
                                            Open Roof
                                        </button>
                                        {isAutoOn && <p className="mt-1 text-[11px] text-gray-500">Disabled while Auto Agent is ON</p>}
                                    </div>
                                )}
                                
                                {plant.roofState === 'open' && (
                                    <div className="text-center">
                                        <p className="text-xs text-green-700 font-medium">Roof is open</p>
                                        <div className="mt-2 space-y-1">
                                            <div className="font-mono text-xs font-bold text-green-800 bg-green-100 px-2 py-1 rounded">
                                                {roofTimeLeft || 'Calculating...'}
                                            </div>
                                            <p className="text-xs text-green-600">Will close automatically</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Linked Device Slot (live) */}
                    {(plant.deviceName && plant.deviceSlot) && (
                        <div className="mb-6 bg-white rounded-lg border border-gray-200">
                            <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                                <div className="text-sm font-semibold text-gray-800">Linked Device Slot</div>
                                <div className="text-xs text-gray-500">{plant.deviceName} / {plant.deviceSlot}</div>
                            </div>
                            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <DetailItem label="Soil Sensor" value={slotLive ? slotLive.soilSensor : '...'} />
                                <DetailItem label="Water Flow" value={slotLive ? (slotLive.waterFlow ? 'On' : 'Off') : '...'} />
                                <DetailItem label="Roof Motor" value={slotLive ? (slotLive.roofMotorControl ? 'On' : 'Off') : '...'} />
                            </div>
                        </div>
                    )}
                </div>
                {/* Footer Actions */}
                <div className="bg-gray-50 px-4 sm:px-6 py-4 rounded-b-2xl border-t border-gray-200">
                    <div className="flex justify-center">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 transition-all duration-200"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlantDetailsModal;