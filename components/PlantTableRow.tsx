import React, { useState, useEffect } from 'react';
import { Plant } from '../types';
import { formatWateringSchedule } from '../utils/formatting';
import { formatTimeLeft } from '../utils/dateUtils';

interface PlantTableRowProps {
    plant: Plant;
    onRemove: (id: string) => void;
    onWateringAction: (id:string) => void;
    onCountdownComplete: (id: string) => void;
    onView: (plant: Plant) => void;
}

const PlantTableRow: React.FC<PlantTableRowProps> = ({ plant, onRemove, onWateringAction, onCountdownComplete, onView }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        if (plant.wateringState !== 'waiting' || !plant.nextWatering) {
            return;
        }

        const interval = setInterval(() => {
            const nextWateringDate = new Date(plant.nextWatering!);
            const now = new Date();
            
            if (now >= nextWateringDate) {
                clearInterval(interval);
                onCountdownComplete(plant.id);
            } else {
                setTimeLeft(formatTimeLeft(plant.nextWatering!));
            }
        }, 1000);

        // Set initial value immediately to prevent flicker
        setTimeLeft(formatTimeLeft(plant.nextWatering!));

        return () => clearInterval(interval);
    }, [plant.wateringState, plant.nextWatering, plant.id, onCountdownComplete]);

    const renderNextWateringCell = () => {
        switch (plant.wateringState) {
            case 'ready':
                return <span className="text-green-600 font-semibold">Ready for watering</span>;
            case 'watering':
                 return <span className="text-blue-600 animate-pulse">Watering in progress...</span>;
            case 'waiting':
                return <span className="font-mono text-gray-700">{timeLeft}</span>;
            default:
                return null;
        }
    };
    
    return (
        <tr className="hover:bg-gray-50 transition-colors">
            <td className="px-3 sm:px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{plant.name}</td>
            <td className="px-3 sm:px-6 py-3 whitespace-nowrap text-sm text-gray-600">{plant.light}</td>
            <td className="px-3 sm:px-6 py-3 whitespace-nowrap text-sm text-gray-600">{formatWateringSchedule(plant.watering)}</td>
            <td className="px-3 sm:px-6 py-3 whitespace-nowrap text-sm font-medium">
                {renderNextWateringCell()}
            </td>
            <td className="px-3 sm:px-6 py-3 whitespace-nowrap text-right text-sm font-medium space-x-2 sm:space-x-3">
                 <button onClick={() => onView(plant)} className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.522 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.478 0-8.268-2.943-9.542-7z" /></svg>
                    View
                </button>
                <button onClick={() => onRemove(plant.id)} className="inline-flex items-center gap-1 text-red-600 hover:text-red-800">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-1-2a2 2 0 00-2-2H9a2 2 0 00-2 2v2" /></svg>
                    Remove
                </button>
            </td>
        </tr>
    );
};

export default PlantTableRow;