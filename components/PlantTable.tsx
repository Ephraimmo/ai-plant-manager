import React from 'react';
import { Plant } from '../types';
import PlantTableRow from './PlantTableRow';
import WateringCycleButton from './WateringCycleButton';

interface PlantTableProps {
    plants: Plant[];
    totalPlants: number;
    onRemove: (id: string) => void;
    onWateringAction: (id: string) => void;
    onCountdownComplete: (id: string) => void;
    onView: (plant: Plant) => void;
}

const PlantTable: React.FC<PlantTableProps> = ({ plants, totalPlants, onRemove, onWateringAction, onCountdownComplete, onView }) => {
    if (totalPlants === 0) {
        return (
            <div className="text-center py-16 px-6 bg-white rounded-xl shadow-md border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">Your garden is empty</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by adding a new plant.</p>
            </div>
        );
    }
    
    if (plants.length === 0) {
        return (
             <div className="text-center py-16 px-6 bg-white rounded-xl shadow-md border border-gray-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">No plants found</h3>
                <p className="mt-1 text-sm text-gray-500">Your search did not match any plants. Try a different name.</p>
            </div>
        );
    }

    // Get plants that need watering
    const plantsNeedingWater = plants.filter(plant => plant.wateringState === 'ready');
    const plantsCurrentlyWatering = plants.filter(plant => plant.wateringState === 'watering');

    return (
        <div className="bg-white shadow-md rounded-xl overflow-hidden border border-gray-200">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">Plants</h3>
                <span className="text-xs text-gray-500">{plants.length} of {totalPlants}</span>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th scope="col" className="px-3 sm:px-6 py-3 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Plant Name</th>
                            <th scope="col" className="px-3 sm:px-6 py-3 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Light</th>
                            <th scope="col" className="px-3 sm:px-6 py-3 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Watering Schedule</th>
                            <th scope="col" className="px-3 sm:px-6 py-3 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Next Watering</th>
                            <th scope="col" className="relative px-3 sm:px-6 py-3 text-left text-[11px] font-semibold tracking-wider text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                        {plants.map((plant, idx) => (
                            <PlantTableRow
                                key={plant.id}
                                plant={plant}
                                onRemove={onRemove}
                                onWateringAction={onWateringAction}
                                onCountdownComplete={onCountdownComplete}
                                onView={onView}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PlantTable;