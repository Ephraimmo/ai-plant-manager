import React, { useState, useEffect } from 'react';
import { Plant } from '../types';
import { formatWateringSchedule } from '../utils/formatting';
import { lookupPlant } from '../services/plantLookupService';
import SuggestionModal from './SuggestionModal';
import { getDeviceNames, subscribeToDeviceSlots } from '../services/deviceServices';
import { getAllPlants } from '../services/plantServices';

interface AddPlantModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAddPlant: (plant: Omit<Plant, 'id' | 'lastWatered' | 'nextWatering' | 'wateringState' | 'roofState' | 'roofOpenUntil'>) => void;
}

const AddPlantModal: React.FC<AddPlantModalProps> = ({ isOpen, onClose, onAddPlant }) => {
    const [plantName, setPlantName] = useState('');
    const [light, setLight] = useState('');
    const [watering, setWatering] = useState(0);
    const [soilStatus, setSoilStatus] = useState('');
    const [temperature, setTemperature] = useState('');
    const [humidity, setHumidity] = useState('');

    const [deviceName, setDeviceName] = useState<string>('');
    const [deviceSlot, setDeviceSlot] = useState<string>('');
    const [deviceNames, setDeviceNames] = useState<string[]>([]);
    const [allSlots, setAllSlots] = useState<string[]>([]);
    const [usedSlots, setUsedSlots] = useState<Set<string>>(new Set());

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isGenerated, setIsGenerated] = useState(false);
    
    const [suggestions, setSuggestions] = useState<Array<{name: string, description: string}>>([]);
    const [isSuggestionModalOpen, setIsSuggestionModalOpen] = useState(false);
    const [originalPlantName, setOriginalPlantName] = useState('');


    const resetForm = () => {
        setPlantName('');
        setLight('');
        setWatering(0);
        setSoilStatus('');
        setTemperature('');
        setHumidity('');
        setDeviceName('');
        setDeviceSlot('');
        setDeviceNames([]);
        setAllSlots([]);
        setUsedSlots(new Set());
        setError(null);
        setIsLoading(false);
        setIsGenerated(false);
        setSuggestions([]);
        setIsSuggestionModalOpen(false);
    };
    
    useEffect(() => {
        if (isOpen) {
            resetForm();
            // Load device names
            getDeviceNames().then(setDeviceNames).catch(() => {});
        }
    }, [isOpen]);

    // Load all slots for selected device and compute used ones (realtime)
    useEffect(() => {
        let unsub: (() => void) | undefined;
        const loadSlots = async () => {
            if (!deviceName) { setAllSlots([]); setUsedSlots(new Set()); return; }
            try {
                const plants = await getAllPlants();
                unsub = subscribeToDeviceSlots(deviceName, (deviceSlotKeys) => {
                    setAllSlots(deviceSlotKeys);
                    const used = new Set(
                        plants
                          .filter(p => p.deviceName === deviceName && p.deviceSlot)
                          .map(p => p.deviceSlot as string)
                    );
                    setUsedSlots(used);
                    if (deviceSlot && used.has(deviceSlot)) {
                        setDeviceSlot('');
                    }
                });
            } catch (e) {
                // ignore
            }
        };
        loadSlots();
        return () => { if (unsub) unsub(); };
    }, [deviceName]);

    const fetchDetails = (name: string) => {
        setIsLoading(true);
        setError(null);
        setIsGenerated(false);
        setLight('');
        setWatering(0);
        setSoilStatus('');
        setTemperature('');
        setHumidity('');

        try {
            console.log('Looking up plant:', name);
            const lookupResult = lookupPlant(name);
            console.log('Lookup result:', lookupResult);
            
            if (lookupResult.mode === 'suggestions') {
                console.log('Found suggestions:', lookupResult.options);
                setSuggestions(lookupResult.options || []);
                setIsSuggestionModalOpen(true);
                setIsLoading(false);
                return;
            }

            if (lookupResult.mode === 'details' && lookupResult.plant) {
                console.log('Found plant details:', lookupResult.plant);
                // Use the plant data directly without calculations
                const plantData = lookupResult.plant;
                
                setLight(plantData.light);
                setWatering(plantData.watering);
                setSoilStatus(plantData.soilStatus);
                setTemperature(plantData.temperature);
                setHumidity(plantData.humidity);
            setIsGenerated(true);
            }
        } catch (err) {
            console.error('Error in fetchDetails:', err);
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateDetails = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = plantName.trim();
        if (!trimmedName) {
            setError("Please enter a plant name.");
            return;
        }

        setOriginalPlantName(trimmedName);
        fetchDetails(trimmedName);
    };
    
    const handleSuggestionSelect = (suggestion: {name: string, description: string}) => {
        setPlantName(suggestion.name);
        setIsSuggestionModalOpen(false);
        fetchDetails(suggestion.name);
    };

    const handleSavePlant = () => {
        if (plantName && light) {
            onAddPlant({ name: plantName, light, watering, soilStatus, temperature, humidity, deviceName: deviceName || null, deviceSlot: deviceSlot || null } as any);
        }
    };
    
    if (!isOpen) {
        return null;
    }

    return (
        <>
        <div 
            className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center p-2 sm:p-4 z-50 transition-opacity"
            aria-labelledby="modal-title"
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transform transition-all"
                onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
            >
                <div className="p-4 sm:p-6 lg:p-8">
                    <div className="flex justify-between items-start">
                         <h2 className="text-2xl font-bold text-green-800" id="modal-title">Add a New Plant</h2>
                         <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                             <span className="sr-only">Close</span>
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                         </button>
                    </div>
                    
                    <form onSubmit={handleGenerateDetails} className="space-y-4 mt-4">
                        {/* Plant Name */}
                        <div>
                            <label htmlFor="plantName" className="block text-sm font-medium text-gray-700 mb-1">Plant Name</label>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                    type="text"
                                    id="plantName"
                                    value={plantName}
                                    onChange={(e) => setPlantName(e.target.value)}
                                    placeholder="e.g., Monstera Deliciosa, Rose, Succulent"
                                    className="flex-grow block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                                    disabled={isLoading}
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    disabled={isLoading || !plantName}
                                    className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                                >
                                {isLoading ? (
                                        <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Generating...
                                        </>
                                    ) : "Generate Details"}
                                </button>
                            </div>
                        </div>

                        {/* Device & Slot selection */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Device</label>
                                <select
                                    value={deviceName}
                                    onChange={(e) => setDeviceName(e.target.value)}
                                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                                >
                                    <option value="">Select device</option>
                                    {deviceNames.map(n => (
                                        <option key={n} value={n}>{n}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Slot</label>
                                <select
                                    value={deviceSlot}
                                    onChange={(e) => setDeviceSlot(e.target.value)}
                                    disabled={!deviceName}
                                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm disabled:opacity-60"
                                >
                                    <option value="">Select slot</option>
                                    {allSlots.map(s => (
                                        <option key={s} value={s} disabled={usedSlots.has(s)}>
                                            {s}{usedSlots.has(s) ? ' (Used)' : ''}
                                        </option>
                                    ))}
                                </select>
                                {deviceName && allSlots.length === 0 && (
                                    <p className="text-xs text-gray-500 mt-1">No slots found for this device.</p>
                                )}
                            </div>
                        </div>

                        {error && <p className="text-red-600 text-sm">{error}</p>}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Temperature</label>
                                <div className="mt-1 p-3 min-h-[40px] bg-green-50 rounded-md text-gray-800 text-sm break-words">
                                    { temperature || '...' }
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Humidity</label>
                                <div className="mt-1 p-3 min-h-[40px] bg-green-50 rounded-md text-gray-800 text-sm break-words">
                                    { humidity || '...' }
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Light Requirements</label>
                                <div className="mt-1 p-3 min-h-[40px] bg-green-50 rounded-md text-gray-800 text-sm break-words">
                                    { light || '...' }
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Watering Schedule</label>
                                <div className="mt-1 p-3 min-h-[40px] bg-green-50 rounded-md text-gray-800 text-sm break-words">
                                    { watering > 0 ? formatWateringSchedule(watering) : '...' }
                                </div>
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Soil Status</label>
                            <div className="mt-1 p-3 min-h-[40px] bg-green-50 rounded-md text-gray-800 text-sm break-words">
                                { soilStatus || '...' }
                            </div>
                        </div>
                    </form>
                </div>
                 <div className="bg-gray-50 px-4 sm:px-6 py-4 rounded-b-2xl flex flex-col sm:flex-row justify-end items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full sm:w-auto px-4 py-2.5 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        Cancel
                    </button>
                    {isGenerated && !isLoading && (
                        <button
                            type="button"
                            onClick={handleSavePlant}
                            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors"
                        >
                            Save Plant
                        </button>
                    )}
                </div>
            </div>
        </div>
        <SuggestionModal 
            isOpen={isSuggestionModalOpen}
            onClose={() => setIsSuggestionModalOpen(false)}
            suggestions={suggestions}
            onSelect={handleSuggestionSelect}
            plantName={originalPlantName}
        />
        </>
    );
};

export default AddPlantModal;