import { GoogleGenAI, Type } from "@google/genai";
import { PlantDetails } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
const CACHE_PREFIX = 'plant-details-cache:';
const FIND_PLANTS_CACHE_PREFIX = 'plant-find-cache:';


const plantDetailsSchema = {
  type: Type.OBJECT,
  properties: {
    light: {
      type: Type.STRING,
      description: "The ideal light requirement in hours per day (e.g., '6-8 hours', '4 hours'). If not applicable, use terms like 'Bright, indirect light'.",
    },
    watering: {
      type: Type.NUMBER,
      description: "The number of times the plant needs to be watered in a typical 7-day week. Use decimals for frequencies less than once a week (e.g., 0.5 for once every two weeks).",
    },
    soilStatus: {
        type: Type.STRING,
        description: "The ideal soil condition (e.g., 'Moist but not waterlogged', 'Allow to dry between waterings').",
    },
    temperature: {
        type: Type.STRING,
        description: "The ideal temperature range for the plant (e.g., '65-80°F' or '18-27°C').",
    },
    humidity: {
        type: Type.STRING,
        description: "The ideal humidity level (e.g., '40-60%', 'High')."
    }
  },
  required: ["light", "watering", "soilStatus", "temperature", "humidity"],
};

const findPlantsSchema = {
    type: Type.OBJECT,
    properties: {
        plantNames: {
            type: Type.ARRAY,
            description: "A list of up to 8 specific plant species that match the user's query. Provide ONLY common names. If the query is already a very specific and unambiguous plant name, return only that name in the list. If no matches are found, return an empty list.",
            items: { 
                type: Type.STRING,
                description: "The common name of a specific plant species (e.g., 'Snake Plant')."
            }
        }
    },
    required: ["plantNames"],
};


export const findSpecificPlants = async (plantName: string): Promise<string[]> => {
    const cacheKey = `${FIND_PLANTS_CACHE_PREFIX}${plantName.trim().toLowerCase()}`;
    const cachedData = sessionStorage.getItem(cacheKey);
    if (cachedData) {
        try {
            return JSON.parse(cachedData);
        } catch (e) {
            console.error("Failed to parse cached find-plants data", e);
            sessionStorage.removeItem(cacheKey);
        }
    }

    try {
        const prompt = `Based on the user's input "${plantName}", identify potential specific plant species.
- If the input is a specific name (e.g., 'Monstera Deliciosa'), return only that name.
- For synonymous inputs (e.g., "Orange", "Orange Plant", "Orange Tree"), consistently resolve them to the same single, most common specific name (e.g., "Orange Tree").
- If the input is a general category (e.g., 'fern'), return a list of 5-8 common, specific types of ferns.
- If the input is a partial name (e.g., 'peace'), return likely full names like 'Peace Lily'.
- Provide ONLY common names, no scientific names or parentheses.
- If no plants match the query, return an empty list.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: findPlantsSchema,
                temperature: 0,
            }
        });

        const jsonText = response.text.trim();
        const data = JSON.parse(jsonText);
        
        if (data && Array.isArray(data.plantNames)) {
            const result: string[] = data.plantNames;
            // Sort suggestions alphabetically for consistent ordering
            result.sort();
            sessionStorage.setItem(cacheKey, JSON.stringify(result));
            return result;
        } else {
            console.warn("Find plants check failed to meet schema, defaulting to empty list.");
            const result: string[] = [];
            sessionStorage.setItem(cacheKey, JSON.stringify(result));
            return result;
        }

    } catch (error) {
        console.error("Error finding specific plants with Gemini API:", error);
        // On error, return an empty list to be handled by the UI
        return [];
    }
};


export const getPlantDetails = async (plantName: string): Promise<PlantDetails> => {
  const cacheKey = `${CACHE_PREFIX}${plantName.trim().toLowerCase()}`;
  
  const cachedData = sessionStorage.getItem(cacheKey);
  if (cachedData) {
      try {
          return JSON.parse(cachedData);
      } catch (e) {
          console.error("Failed to parse cached plant data", e);
          sessionStorage.removeItem(cacheKey);
      }
  }
    
  try {
    const prompt = `Provide care details for the plant: "${plantName}". Focus on concise, actionable information as per the schema.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: plantDetailsSchema,
        temperature: 0,
      }
    });

    const jsonText = response.text.trim();
    const plantData = JSON.parse(jsonText);

    // Basic validation
    if (plantData && typeof plantData.light === 'string' && typeof plantData.watering === 'number') {
        sessionStorage.setItem(cacheKey, JSON.stringify(plantData));
        return plantData;
    } else {
        throw new Error("Invalid data structure received from AI.");
    }

  } catch (error) {
    console.error("Error fetching plant details from Gemini API:", error);
    throw new Error("Could not fetch plant details. Please check the plant name and try again.");
  }
};