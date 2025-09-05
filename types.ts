export interface Plant {
    id: string;
    name: string;
    light: string;
    watering: number; // times per week
    soilStatus: string;
    temperature: string;
    humidity: string;
    wateringState: 'ready' | 'watering' | 'waiting';
    lastWatered: string | null; // ISO date string
    nextWatering: string | null; // ISO date string
    roofState: 'open' | 'closed';
    roofOpenUntil: string | null; // ISO date string
    // Optional: pause flag for roof countdown; when true the UI countdown pauses
    pauseroofopenuntil?: boolean | null;
    // When paused, store remaining milliseconds to resume accurately
    roofPausedRemainingMs?: number | null;
    // When paused, store ISO timestamp when pause started to compute elapsed pause
    roofPauseStartedAt?: string | null;
    // Optional: link plant to a device and slot
    deviceName?: string | null;
    deviceSlot?: string | null;
    // Optional: Auto Agent toggle
    autoAgentmode?: boolean | null;
}

export interface PlantDetails {
    light: string;
    watering: number;
    soilStatus: string;
    temperature: string;
    humidity: string;
}