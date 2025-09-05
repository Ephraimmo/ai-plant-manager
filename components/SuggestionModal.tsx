import React from 'react';

interface SuggestionModalProps {
    isOpen: boolean;
    onClose: () => void;
    suggestions: Array<{name: string, description: string}>;
    onSelect: (suggestion: {name: string, description: string}) => void;
    plantName: string;
}

const SuggestionModal: React.FC<SuggestionModalProps> = ({ isOpen, onClose, suggestions, onSelect, plantName }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-gray-900 bg-opacity-80 flex items-center justify-center p-2 sm:p-4 z-[60]"
            aria-labelledby="suggestion-modal-title"
            role="dialog"
            aria-modal="true"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl shadow-xl w-full max-w-md transform transition-all"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 sm:p-6">
                    <h2 className="text-xl font-bold text-gray-800" id="suggestion-modal-title">
                        Be More Specific
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        The name <span className="font-semibold">"{plantName}"</span> seems to be a general category. Please choose a more specific plant from the list below for accurate results.
                    </p>
                    <ul className="mt-4 max-h-60 overflow-y-auto space-y-2 pr-2">
                        {suggestions.map((suggestion, index) => (
                            <li key={index}>
                                <button 
                                    onClick={() => onSelect(suggestion)}
                                    className="w-full text-left px-4 py-3 text-sm bg-gray-100 rounded-md hover:bg-green-100 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                                >
                                    <div className="font-medium text-gray-900">{suggestion.name}</div>
                                    <div className="text-xs text-gray-600 mt-1">{suggestion.description}</div>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="bg-gray-50 px-4 sm:px-6 py-3 rounded-b-2xl flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SuggestionModal;