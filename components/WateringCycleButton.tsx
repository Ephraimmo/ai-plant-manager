import React, { useState, useEffect } from 'react';
import { Plant } from '../types';
import { formatTimeLeft } from '../utils/dateUtils';

interface WateringCycleButtonProps {
    plant: Plant;
    onWateringAction: (id: string) => void;
    onCountdownComplete: (id: string) => void;
    className?: string;
    disabled?: boolean;
}

const WateringCycleButton: React.FC<WateringCycleButtonProps> = ({ 
    plant, 
    onWateringAction, 
    onCountdownComplete,
    className = "",
    disabled = false
}) => {
    const [timeLeft, setTimeLeft] = useState<string>('');

    // Countdown effect for waiting state
    useEffect(() => {
        if (plant.wateringState !== 'waiting' || !plant.nextWatering) {
            setTimeLeft('');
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

    const handleButtonClick = () => {
        if (disabled) return;
        onWateringAction(plant.id);
    };

    const getButtonContent = () => {
        switch (plant.wateringState) {
            case 'ready':
                return {
                    text: 'Water',
                    icon: (
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                    ),
                    className: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 text-white",
                    disabled: false
                };
            
            case 'watering':
                return {
                    text: 'Stop',
                    icon: (
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ),
                    className: "bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white animate-pulse",
                    disabled: false
                };
            
            case 'waiting':
                return {
                    text: 'Water',
                    icon: (
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                    ),
                    className: "bg-gray-400 cursor-not-allowed text-gray-600",
                    disabled: true
                };
            
            default:
                return {
                    text: 'Water',
                    icon: null,
                    className: "bg-gray-400 cursor-not-allowed text-gray-600",
                    disabled: true
                };
        }
    };

    const buttonContent = getButtonContent();

    return (
        <div className={`flex flex-col items-center space-y-2 ${className}`}>
            {/* Main Watering Button */}
            <button
                onClick={handleButtonClick}
                disabled={buttonContent.disabled || disabled}
                className={`
                    inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm 
                    transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 
                    ${buttonContent.className}
                    ${(buttonContent.disabled || disabled) ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105'}
                `}
            >
                {buttonContent.icon}
                {buttonContent.text}
            </button>

            {/* Countdown Display for Waiting State */}
            {plant.wateringState === 'waiting' && plant.nextWatering && (
                <div className="text-center">
                    <div className="text-xs text-gray-600 mb-1">Next watering in:</div>
                    <div className="font-mono text-sm font-medium text-gray-800 bg-gray-100 px-3 py-1 rounded-md">
                        {timeLeft}
                    </div>
                </div>
            )}

            {/* Status Indicator */}
            <div className="text-center">
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    plant.wateringState === 'ready' 
                        ? 'bg-green-100 text-green-800' 
                        : plant.wateringState === 'watering' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-yellow-100 text-yellow-800'
                }`}>
                    {plant.wateringState === 'ready' && (
                        <>
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                            Ready
                        </>
                    )}
                    {plant.wateringState === 'watering' && (
                        <>
                            <div className="w-2 h-2 bg-blue-500 rounded-full mr-1 animate-pulse"></div>
                            Watering
                        </>
                    )}
                    {plant.wateringState === 'waiting' && (
                        <>
                            <div className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></div>
                            Waiting
                        </>
                    )}
                </div>
            </div>

            {/* Last Watered Info */}
            {plant.lastWatered && (
                <div className="text-center">
                    <div className="text-xs text-gray-500">
                        Last watered: {new Date(plant.lastWatered).toLocaleDateString()}
                    </div>
                </div>
            )}
        </div>
    );
};

export default WateringCycleButton;
