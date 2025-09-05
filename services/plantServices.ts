import { 
  ref, 
  push, 
  get, 
  update, 
  remove, 
  query, 
  orderByChild, 
  equalTo,
  onValue,
  off
} from "firebase/database";
import { database } from "./firebaseConfig";
import { Plant } from "../types";

const PLANTS_REF = "plants";

// Create a new plant
export const createPlant = async (plant: Omit<Plant, 'id'>): Promise<string> => {
  try {
    const plantsRef = ref(database, PLANTS_REF);
    const newPlantRef = await push(plantsRef, plant);
    return newPlantRef.key!;
  } catch (error) {
    console.error("Error creating plant:", error);
    throw new Error("Failed to create plant");
  }
};

// Get all plants
export const getAllPlants = async (): Promise<Plant[]> => {
  try {
    const plantsRef = ref(database, PLANTS_REF);
    const snapshot = await get(plantsRef);
    
    if (snapshot.exists()) {
      const plants: Plant[] = [];
      snapshot.forEach((childSnapshot) => {
        plants.push({
          id: childSnapshot.key!,
          ...childSnapshot.val()
        });
      });
      return plants;
    }
    return [];
  } catch (error) {
    console.error("Error fetching plants:", error);
    throw new Error("Failed to fetch plants");
  }
};

// Get a single plant by ID
export const getPlantById = async (plantId: string): Promise<Plant | null> => {
  try {
    const plantRef = ref(database, `${PLANTS_REF}/${plantId}`);
    const snapshot = await get(plantRef);
    
    if (snapshot.exists()) {
      return {
        id: snapshot.key!,
        ...snapshot.val()
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching plant:", error);
    throw new Error("Failed to fetch plant");
  }
};

// Update a plant
export const updatePlant = async (plantId: string, updates: Partial<Plant>): Promise<void> => {
  try {
    const plantRef = ref(database, `${PLANTS_REF}/${plantId}`);
    await update(plantRef, updates);
  } catch (error) {
    console.error("Error updating plant:", error);
    throw new Error("Failed to update plant");
  }
};

// Delete a plant
export const deletePlant = async (plantId: string): Promise<void> => {
  try {
    const plantRef = ref(database, `${PLANTS_REF}/${plantId}`);
    await remove(plantRef);
  } catch (error) {
    console.error("Error deleting plant:", error);
    throw new Error("Failed to delete plant");
  }
};

// Get plants by watering state
export const getPlantsByWateringState = async (wateringState: Plant['wateringState']): Promise<Plant[]> => {
  try {
    const plantsRef = ref(database, PLANTS_REF);
    const wateringStateQuery = query(plantsRef, orderByChild('wateringState'), equalTo(wateringState));
    const snapshot = await get(wateringStateQuery);
    
    if (snapshot.exists()) {
      const plants: Plant[] = [];
      snapshot.forEach((childSnapshot) => {
        plants.push({
          id: childSnapshot.key!,
          ...childSnapshot.val()
        });
      });
      return plants;
    }
    return [];
  } catch (error) {
    console.error("Error fetching plants by watering state:", error);
    throw new Error("Failed to fetch plants by watering state");
  }
};

// Get plants that need watering (ready state)
export const getPlantsNeedingWater = async (): Promise<Plant[]> => {
  return getPlantsByWateringState('ready');
};

// Update plant watering state
export const updatePlantWateringState = async (
  plantId: string, 
  wateringState: Plant['wateringState'],
  lastWatered?: string,
  nextWatering?: string
): Promise<void> => {
  try {
    const updates: Partial<Plant> = { wateringState };
    if (lastWatered) updates.lastWatered = lastWatered;
    if (nextWatering) updates.nextWatering = nextWatering;
    
    await updatePlant(plantId, updates);
  } catch (error) {
    console.error("Error updating plant watering state:", error);
    throw new Error("Failed to update plant watering state");
  }
};

// Update plant roof state
export const updatePlantRoofState = async (
  plantId: string,
  roofState: Plant['roofState'],
  roofOpenUntil?: string | null,
  roofPausedRemainingMs?: number | null,
  roofPauseStartedAt?: string | null
): Promise<void> => {
  try {
    const updates: Partial<Plant> = { roofState };
    // If caller provided a value (including null), propagate it.
    if (roofOpenUntil !== undefined) {
      updates.roofOpenUntil = roofOpenUntil;
    }
    if (roofPausedRemainingMs !== undefined) {
      (updates as any).roofPausedRemainingMs = roofPausedRemainingMs;
    }
    if (roofPauseStartedAt !== undefined) {
      (updates as any).roofPauseStartedAt = roofPauseStartedAt;
    }
    // Maintain a pause flag for roof countdown lifecycle
    if (roofState === 'open') {
      (updates as any).pauseroofopenuntil = false;
    } else if (roofState === 'closed') {
      (updates as any).pauseroofopenuntil = null;
      (updates as any).roofPausedRemainingMs = null;
      (updates as any).roofPauseStartedAt = null;
    }
    
    await updatePlant(plantId, updates);
  } catch (error) {
    console.error("Error updating plant roof state:", error);
    throw new Error("Failed to update plant roof state");
  }
};

// Real-time listener for plants
export const subscribeToPlants = (callback: (plants: Plant[]) => void): (() => void) => {
  const plantsRef = ref(database, PLANTS_REF);
  
  const unsubscribe = onValue(plantsRef, (snapshot) => {
    if (snapshot.exists()) {
      const plants: Plant[] = [];
      snapshot.forEach((childSnapshot) => {
        plants.push({
          id: childSnapshot.key!,
          ...childSnapshot.val()
        });
      });
      callback(plants);
    } else {
      callback([]);
    }
  });
  
  // Return unsubscribe function
  return () => off(plantsRef, 'value', unsubscribe);
};

// Search plants by name
export const searchPlantsByName = async (searchTerm: string): Promise<Plant[]> => {
  try {
    const plantsRef = ref(database, PLANTS_REF);
    const snapshot = await get(plantsRef);
    
    if (snapshot.exists()) {
      const plants: Plant[] = [];
      const searchLower = searchTerm.toLowerCase();
      
      snapshot.forEach((childSnapshot) => {
        const plantName = childSnapshot.val().name?.toLowerCase() || '';
        if (plantName.includes(searchLower)) {
          plants.push({
            id: childSnapshot.key!,
            ...childSnapshot.val()
          });
        }
      });
      return plants;
    }
    return [];
  } catch (error) {
    console.error("Error searching plants:", error);
    throw new Error("Failed to search plants");
  }
};

// Get plants by light requirements
export const getPlantsByLightRequirement = async (lightRequirement: string): Promise<Plant[]> => {
  try {
    const plantsRef = ref(database, PLANTS_REF);
    const snapshot = await get(plantsRef);
    
    if (snapshot.exists()) {
      const plants: Plant[] = [];
      const lightLower = lightRequirement.toLowerCase();
      
      snapshot.forEach((childSnapshot) => {
        const plantLight = childSnapshot.val().light?.toLowerCase() || '';
        if (plantLight.includes(lightLower)) {
          plants.push({
            id: childSnapshot.key!,
            ...childSnapshot.val()
          });
        }
      });
      return plants;
    }
    return [];
  } catch (error) {
    console.error("Error fetching plants by light requirement:", error);
    throw new Error("Failed to fetch plants by light requirement");
  }
};
