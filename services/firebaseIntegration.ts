import { useEffect, useState, useRef } from 'react';
import { Plant } from '../types';
import { 
  createPlant, 
  getAllPlants, 
  updatePlant, 
  deletePlant, 
  subscribeToPlants,
  updatePlantWateringState,
  updatePlantRoofState
} from './plantServices';
import { calculateNextWateringDate, getLightHoursToMilliseconds } from '../utils/dateUtils';
import { subscribeToDeviceSlots, subscribeToDeviceSlotValues, updateDeviceSlot } from './deviceServices';

export const useFirebasePlants = () => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const deviceUnsubsRef = useRef<Record<string, () => void>>({});

  useEffect(() => {
    // Initial load
    const loadPlants = async () => {
      try {
        setLoading(true);
        const fetchedPlants = await getAllPlants();
        setPlants(fetchedPlants);
        setError(null);
      } catch (err) {
        setError('Failed to load plants from database');
        console.error('Error loading plants:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPlants();

    // Subscribe to real-time updates
    const unsubscribe = subscribeToPlants((updatedPlants) => {
      setPlants(updatedPlants);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Ensure roofOpenUntil exists when roof is open (handles manual DB changes)
  useEffect(() => {
    const fixRoofTimestamps = async () => {
      try {
        const now = Date.now();
        // If open and not paused but missing/expired timestamp -> set new based on remaining or light requirement
        const fixes = plants
          .filter(p => p.roofState === 'open' && !p.pauseroofopenuntil)
          .filter(p => !p.roofOpenUntil || new Date(p.roofOpenUntil).getTime() <= now);

        for (const plant of fixes) {
          const remainingOverride = (plant as any).roofPausedRemainingMs as number | undefined;
          const durationMs = remainingOverride && remainingOverride > 0
            ? remainingOverride
            : getLightHoursToMilliseconds(plant.light);
          const roofOpenUntil = new Date(now + durationMs).toISOString();
          // Clear stored remaining since we're resuming, and write new close time
          await updatePlantRoofState(plant.id, 'open', roofOpenUntil, null);
        }

        // Keep device slot in sync with plant states
        const linkeds = plants.filter(p => p.deviceName && p.deviceSlot);
        for (const p of linkeds) {
          const desiredRoof = p.roofState === 'open';
          const desiredFlow = p.wateringState === 'watering';
          await updateDeviceSlot(p.deviceName as string, p.deviceSlot as string, { roofMotorControl: desiredRoof, waterFlow: desiredFlow });
        }

        // If roof was closed externally, ensure roofOpenUntil and pause artifacts are removed
        const clearers = plants
          .filter(p => p.roofState === 'closed' && (p.roofOpenUntil || (p as any).pauseroofopenuntil || (p as any).roofPausedRemainingMs));

        for (const plant of clearers) {
          await updatePlantRoofState(plant.id, 'closed', null, null);
        }
      } catch (err) {
        console.error('Failed to normalize roof states:', err);
      }
    };

    if (plants.length > 0) {
      void fixRoofTimestamps();
    }
  }, [plants]);

  // Subscribe to linked device slot updates; drive plant states based on slot changes
  useEffect(() => {
    // cleanup previous subscriptions
    Object.values(deviceUnsubsRef.current).forEach(unsub => {
      try { unsub(); } catch {}
    });
    deviceUnsubsRef.current = {};

    plants.forEach((p) => {
      if (!p.deviceName || !p.deviceSlot) return;
      const key = `${p.deviceName}/${p.deviceSlot}`;
      const unsub = subscribeToDeviceSlotValues(p.deviceName, p.deviceSlot, async (slot) => {
        if (!slot) return;
        try {
          // Roof motor -> roofState
          if (slot.roofMotorControl && p.roofState !== 'open') {
            const ms = getLightHoursToMilliseconds(p.light);
            const until = new Date(Date.now() + ms).toISOString();
            await updatePlantRoofState(p.id, 'open', until, null);
          }
          if (!slot.roofMotorControl && p.roofState !== 'closed') {
            await updatePlantRoofState(p.id, 'closed', null, null);
          }

          // Water flow -> wateringState
          if (slot.waterFlow && p.wateringState !== 'watering') {
            await updatePlant(p.id, { wateringState: 'watering' } as Partial<Plant>);
          }
          if (!slot.waterFlow && p.wateringState === 'watering') {
            const nowIso = new Date().toISOString();
            await updatePlant(p.id, {
              wateringState: 'waiting',
              lastWatered: nowIso,
              nextWatering: calculateNextWateringDate(nowIso, p.watering)
            } as Partial<Plant>);
          }
        } catch (e) {
          console.error('Failed syncing states from device slot:', e);
        }
      });
      deviceUnsubsRef.current[key] = unsub;
    });

    return () => {
      Object.values(deviceUnsubsRef.current).forEach(unsub => {
        try { unsub(); } catch {}
      });
      deviceUnsubsRef.current = {};
    };
  }, [plants]);

  const addPlant = async (plant: Omit<Plant, 'id' | 'lastWatered' | 'nextWatering' | 'wateringState' | 'roofState' | 'roofOpenUntil'>) => {
    try {
      const newPlant: Omit<Plant, 'id'> = {
        ...plant,
        wateringState: 'ready',
        lastWatered: null,
        nextWatering: null,
        roofState: 'closed',
        roofOpenUntil: null,
      };

      const plantId = await createPlant(newPlant);
      // The real-time listener will automatically update the state
      return plantId;
    } catch (err) {
      setError('Failed to add plant');
      throw err;
    }
  };

  const removePlant = async (id: string) => {
    try {
      await deletePlant(id);
      // The real-time listener will automatically update the state
    } catch (err) {
      setError('Failed to remove plant');
      throw err;
    }
  };

  const handleWateringAction = async (id: string) => {
    try {
      const plant = plants.find(p => p.id === id);
      if (!plant) return;

      let updates: Partial<Plant> = {};
      
      switch (plant.wateringState) {
        case 'ready':
          updates = { wateringState: 'watering' as const };
          break;
        case 'watering': {
          const now = new Date().toISOString();
          updates = {
            wateringState: 'waiting' as const,
            lastWatered: now,
            nextWatering: calculateNextWateringDate(now, plant.watering),
          };
          break;
        }
        default:
          return;
      }

      await updatePlant(id, updates);
      // Reflect to device slot if linked
      const refreshed = plants.find(p => p.id === id);
      if (refreshed?.deviceName && refreshed.deviceSlot) {
        const desiredFlow = (updates as any).wateringState === 'watering';
        await updateDeviceSlot(refreshed.deviceName, refreshed.deviceSlot, { waterFlow: desiredFlow });
      }
      // The real-time listener will automatically update the state
    } catch (err) {
      setError('Failed to update watering state');
      throw err;
    }
  };

  const handleCountdownComplete = async (id: string) => {
    try {
      await updatePlantWateringState(id, 'ready', undefined, null);
      // Also ensure waterFlow is off if linked
      const plant = plants.find(p => p.id === id);
      if (plant?.deviceName && plant.deviceSlot) {
        await updateDeviceSlot(plant.deviceName, plant.deviceSlot, { waterFlow: false });
      }
      // The real-time listener will automatically update the state
    } catch (err) {
      setError('Failed to update watering state');
      throw err;
    }
  };

  const handleToggleRoof = async (id: string) => {
    try {
      const plant = plants.find(p => p.id === id);
      if (!plant) return;

      // Calculate roof opening duration based on plant's light requirements
      const lightHoursMs = getLightHoursToMilliseconds(plant.light);
      const roofOpenUntil = new Date(Date.now() + lightHoursMs).toISOString();
      
      console.log(`Opening roof for plant: ${plant.name}`);
      console.log(`Light requirements: ${plant.light}`);
      console.log(`Roof will be open for: ${lightHoursMs / (1000 * 60 * 60)} hours`);
      console.log(`Roof will close at: ${roofOpenUntil}`);
      
      // Opening sets pauseroofopenuntil to false inside updatePlantRoofState
      await updatePlantRoofState(id, 'open', roofOpenUntil, null);
      // Also reflect to device slot if linked
      if (plant.deviceName && plant.deviceSlot) {
        await updateDeviceSlot(plant.deviceName, plant.deviceSlot, { roofMotorControl: true });
      }
      // The real-time listener will automatically update the state
    } catch (err) {
      setError('Failed to update roof state');
      throw err;
    }
  };

  const handleRoofCycleComplete = async (id: string) => {
    try {
      // Closing clears pauseroofopenuntil inside updatePlantRoofState
      await updatePlantRoofState(id, 'closed', null, null);
      // Reflect to device slot if linked
      const plant = plants.find(p => p.id === id);
      if (plant?.deviceName && plant.deviceSlot) {
        await updateDeviceSlot(plant.deviceName, plant.deviceSlot, { roofMotorControl: false });
      }
      // The real-time listener will automatically update the state
    } catch (err) {
      setError('Failed to update roof state');
      throw err;
    }
  };

  const searchPlants = (searchTerm: string): Plant[] => {
    return plants.filter(plant => 
      plant.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  return {
    plants,
    loading,
    error,
    addPlant,
    removePlant,
    handleWateringAction,
    handleCountdownComplete,
    handleToggleRoof,
    handleRoofCycleComplete,
    searchPlants,
    clearError: () => setError(null)
  };
};
