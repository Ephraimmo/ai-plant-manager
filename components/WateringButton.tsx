import React from 'react';
import { Plant } from '../types';

interface WateringButtonProps {
    wateringState: Plant['wateringState'];
    onClick: () => void;
}

const WateringButton: React.FC<WateringButtonProps> = ({ wateringState, onClick }) => {
    const baseClasses = "font-medium px-3 py-1.5 text-sm rounded-md transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 min-w-[80px] text-center";

    switch (wateringState) {
        case 'ready':
            return (
                <button 
                    onClick={onClick} 
                    className={`${baseClasses} text-white bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 shadow-sm`}
                >
                    Water
                </button>
            );
        case 'watering':
             return (
                <button 
                    onClick={onClick} 
                    className={`${baseClasses} text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-400 shadow-sm`}
                >
                    Stop
                </button>
            );
        case 'waiting':
            return (
                <button 
                    disabled 
                    className={`${baseClasses} text-gray-500 bg-gray-200 cursor-not-allowed`}
                >
                    Water
                </button>
            );
        default:
            return null;
    }
};

export default WateringButton;