import { PlantDetails } from '../types';

export interface PlantLookupResponse {
  mode: 'details' | 'suggestions';
  plant?: PlantDetails;
  options?: Array<{
    name: string;
    description: string;
  }>;
}

export interface PlantCalculationInputs {
  plantName: string;
  locationType: 'Ground' | 'Cube' | 'Bowl' | 'Cup';
  environment: 'Indoor' | 'Outdoor';
  plantAge: number; // days since planted
  cubeSize?: string; // if location is Cube
  containerSize?: string; // if location is Bowl or Cup
  growthStage?: 'seedling' | 'growing' | 'grown'; // if location is Cube
}

// Comprehensive plant database with specific plants and general categories
const PLANT_DATABASE = {
  // Specific plants
  'aloe vera': {
    light: 'Bright, indirect light (6-8 hours)',
    watering: 1, // times per week
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '65-80°F (18-27°C)',
    humidity: 'Low to moderate (30-50%)'
  },
  'monstera deliciosa': {
    light: 'Bright, indirect light (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix with perlite',
    temperature: '65-85°F (18-29°C)',
    humidity: 'High (60-80%)'
  },
  'snake plant': {
    light: 'Low to bright indirect light (4-8 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-85°F (15-29°C)',
    humidity: 'Low (30-50%)'
  },
  'pothos': {
    light: 'Low to bright indirect light (4-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-85°F (18-29°C)',
    humidity: 'Moderate (40-60%)'
  },
  'fiddle leaf fig': {
    light: 'Bright, indirect light (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate to high (50-70%)'
  },
  'peace lily': {
    light: 'Low to bright indirect light (4-8 hours)',
    watering: 3,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-80°F (18-27°C)',
    humidity: 'High (60-80%)'
  },
  'spider plant': {
    light: 'Bright, indirect light (4-6 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'rubber plant': {
    light: 'Bright, indirect light (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-80°F (18-27°C)',
    humidity: 'Moderate (40-60%)'
  },
  'zz plant': {
    light: 'Low to bright indirect light (4-8 hours)',
    watering: 1,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Low (30-50%)'
  },
  'philodendron': {
    light: 'Bright, indirect light (4-6 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-80°F (18-27°C)',
    humidity: 'Moderate (40-60%)'
  },
  'succulent': {
    light: 'Bright, direct light (6-8 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-80°F (15-27°C)',
    humidity: 'Low (30-40%)'
  },
  'cactus': {
    light: 'Bright, direct light (8+ hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus mix',
    temperature: '65-85°F (18-29°C)',
    humidity: 'Low (20-40%)'
  },
  'herb': {
    light: 'Bright, direct light (6-8 hours)',
    watering: 3,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'tomato': {
    light: 'Full sun (8+ hours)',
    watering: 4,
    soilStatus: 'Rich, well-draining soil',
    temperature: '70-85°F (21-29°C)',
    humidity: 'Moderate (50-70%)'
  },
  'basil': {
    light: 'Bright, direct light (6-8 hours)',
    watering: 3,
    soilStatus: 'Well-draining potting mix',
    temperature: '70-80°F (21-27°C)',
    humidity: 'Moderate (40-60%)'
  },
  'mint': {
    light: 'Partial to full sun (4-6 hours)',
    watering: 4,
    soilStatus: 'Moist, well-draining soil',
    temperature: '65-75°F (18-24°C)',
    humidity: 'High (60-80%)'
  },
  'lavender': {
    light: 'Full sun (8+ hours)',
    watering: 2,
    soilStatus: 'Well-draining, slightly alkaline soil',
    temperature: '60-75°F (15-24°C)',
    humidity: 'Low (30-50%)'
  },
  'rosemary': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining, slightly alkaline soil',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Low (30-50%)'
  },
  'thyme': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining, slightly alkaline soil',
    temperature: '60-75°F (15-24°C)',
    humidity: 'Low (30-50%)'
  },
  'oregano': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining soil',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Low (30-50%)'
  },
  'jade plant': {
    light: 'Bright, indirect light (4-6 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Low (30-50%)'
  },
  'echeveria': {
    light: 'Bright, direct light (6-8 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-80°F (15-27°C)',
    humidity: 'Low (30-40%)'
  },
  'sedum': {
    light: 'Bright, direct light (6-8 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-80°F (15-27°C)',
    humidity: 'Low (30-40%)'
  },
  'haworthia': {
    light: 'Bright, indirect light (4-6 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-80°F (15-27°C)',
    humidity: 'Low (30-40%)'
  },
  'crassula': {
    light: 'Bright, indirect light (4-6 hours)',
    watering: 1,
    soilStatus: 'Well-draining cactus/succulent mix',
    temperature: '60-80°F (15-27°C)',
    humidity: 'Low (30-40%)'
  },
  'marigold': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'petunia': {
    light: 'Full sun (6-8 hours)',
    watering: 3,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'geranium': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'impatiens': {
    light: 'Partial shade (4-6 hours)',
    watering: 3,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'High (60-80%)'
  },
  'begonia': {
    light: 'Partial shade (4-6 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'High (60-80%)'
  },
  'pansy': {
    light: 'Partial sun (4-6 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '60-70°F (15-21°C)',
    humidity: 'Moderate (40-60%)'
  },
  'snapdragon': {
    light: 'Full sun (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  },
  'zinnia': {
    light: 'Full sun (8+ hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '70-80°F (21-27°C)',
    humidity: 'Moderate (40-60%)'
  }
};

// General plant categories with suggestions
const PLANT_CATEGORIES = {
  'rose': [
    { name: 'Hybrid Tea Rose', description: 'Classic long-stemmed roses with large, fragrant blooms' },
    { name: 'Climbing Rose', description: 'Vigorous roses that grow vertically on supports' },
    { name: 'Shrub Rose', description: 'Hardy, low-maintenance roses with continuous blooms' },
    { name: 'Miniature Rose', description: 'Compact roses perfect for containers and small spaces' },
    { name: 'Floribunda Rose', description: 'Cluster-flowering roses with abundant blooms' }
  ],
  'succulent': [
    { name: 'Echeveria', description: 'Rosette-forming succulents with colorful, fleshy leaves' },
    { name: 'Sedum', description: 'Low-growing succulents perfect for ground cover' },
    { name: 'Crassula', description: 'Tree-like succulents including the popular Jade Plant' },
    { name: 'Haworthia', description: 'Small, rosette succulents with distinctive patterns' },
    { name: 'Aloe', description: 'Medicinal succulents with gel-filled leaves' }
  ],
  'herb': [
    { name: 'Basil', description: 'Aromatic herb perfect for Italian cooking' },
    { name: 'Mint', description: 'Refreshing herb that spreads easily' },
    { name: 'Rosemary', description: 'Woody herb with needle-like leaves' },
    { name: 'Thyme', description: 'Small-leaved herb with earthy flavor' },
    { name: 'Oregano', description: 'Mediterranean herb essential for pizza and pasta' },
    { name: 'Parsley', description: 'Biennial herb with curly or flat leaves' },
    { name: 'Cilantro', description: 'Fresh herb popular in Mexican and Asian cuisine' },
    { name: 'Sage', description: 'Aromatic herb with soft, gray-green leaves' }
  ],
  'vegetable': [
    { name: 'Tomato', description: 'Popular fruit vegetable with many varieties' },
    { name: 'Lettuce', description: 'Leafy green perfect for salads' },
    { name: 'Carrot', description: 'Root vegetable rich in beta-carotene' },
    { name: 'Pepper', description: 'Colorful vegetables from sweet to spicy' },
    { name: 'Cucumber', description: 'Refreshing vine vegetable' },
    { name: 'Spinach', description: 'Nutrient-dense leafy green' },
    { name: 'Radish', description: 'Fast-growing root vegetable' },
    { name: 'Beet', description: 'Colorful root vegetable with edible leaves' }
  ],
  'houseplant': [
    { name: 'Monstera Deliciosa', description: 'Large, split-leaf tropical plant' },
    { name: 'Snake Plant', description: 'Low-maintenance plant with upright leaves' },
    { name: 'Pothos', description: 'Trailing vine perfect for hanging baskets' },
    { name: 'Fiddle Leaf Fig', description: 'Trendy tree-like houseplant' },
    { name: 'Peace Lily', description: 'Elegant plant with white flowers' },
    { name: 'Spider Plant', description: 'Easy-care plant that produces baby plants' },
    { name: 'Rubber Plant', description: 'Glossy-leaved tree-like plant' },
    { name: 'ZZ Plant', description: 'Nearly indestructible low-light plant' }
  ],
  'flower': [
    { name: 'Marigold', description: 'Bright, cheerful annual flowers' },
    { name: 'Petunia', description: 'Colorful trailing flowers' },
    { name: 'Geranium', description: 'Popular container and garden flowers' },
    { name: 'Impatiens', description: 'Shade-loving annual flowers' },
    { name: 'Begonia', description: 'Versatile flowers for sun or shade' },
    { name: 'Pansy', description: 'Cool-season flowers with face-like blooms' },
    { name: 'Snapdragon', description: 'Tall spikes of colorful flowers' },
    { name: 'Zinnia', description: 'Easy-to-grow annual flowers' }
  ]
};

export const lookupPlant = (plantName: string): PlantLookupResponse => {
  const normalizedName = plantName.toLowerCase().trim();
  
  // Check if it's a specific plant
  if (PLANT_DATABASE[normalizedName as keyof typeof PLANT_DATABASE]) {
    const plantData = PLANT_DATABASE[normalizedName as keyof typeof PLANT_DATABASE];
    return {
      mode: 'details',
      plant: plantData
    };
  }
  
  // Check if it's a general category
  if (PLANT_CATEGORIES[normalizedName as keyof typeof PLANT_CATEGORIES]) {
    return {
      mode: 'suggestions',
      options: PLANT_CATEGORIES[normalizedName as keyof typeof PLANT_CATEGORIES]
    };
  }
  
  // Enhanced partial matching: Find all plants that contain the search term
  const allMatches = Object.keys(PLANT_DATABASE).filter(key => 
    key.includes(normalizedName) || normalizedName.includes(key)
  );
  
  // Also check if the search term is part of any plant names
  const containsSearchTerm = Object.keys(PLANT_DATABASE).filter(key => 
    key.includes(normalizedName)
  );
  
  // Combine both types of matches
  const allPlantMatches = [...new Set([...allMatches, ...containsSearchTerm])];
  
  if (allPlantMatches.length === 1) {
    const plantData = PLANT_DATABASE[allPlantMatches[0] as keyof typeof PLANT_DATABASE];
    return {
      mode: 'details',
      plant: plantData
    };
  }
  
  if (allPlantMatches.length > 1) {
    // Return all matching plants with their actual details
    return {
      mode: 'suggestions',
      options: allPlantMatches.map(match => {
        const plantData = PLANT_DATABASE[match as keyof typeof PLANT_DATABASE];
        return {
          name: match.charAt(0).toUpperCase() + match.slice(1),
          description: `${plantData.light} • Water: ${plantData.watering}x/week • ${plantData.temperature}`
        };
      })
    };
  }
  
  // If still not found, return generic plant data
  return {
    mode: 'details',
    plant: {
      light: 'Bright, indirect light (6-8 hours)',
      watering: 2,
      soilStatus: 'Well-draining potting mix',
      temperature: '65-75°F (18-24°C)',
      humidity: 'Moderate (40-60%)'
    }
  };
};

export const calculatePlantRequirements = (inputs: PlantCalculationInputs): PlantDetails => {
  const basePlant = PLANT_DATABASE[inputs.plantName.toLowerCase() as keyof typeof PLANT_DATABASE] || {
    light: 'Bright, indirect light (6-8 hours)',
    watering: 2,
    soilStatus: 'Well-draining potting mix',
    temperature: '65-75°F (18-24°C)',
    humidity: 'Moderate (40-60%)'
  };

  // Calculate growth stage based on age
  const growthStage = inputs.plantAge === 0 ? 'seedling' : 
                     inputs.plantAge < 30 ? 'seedling' :
                     inputs.plantAge < 90 ? 'growing' : 'grown';

  // Adjust watering based on growth stage
  let wateringMultiplier = 1;
  if (growthStage === 'seedling') wateringMultiplier = 1.5;
  else if (growthStage === 'growing') wateringMultiplier = 1.2;
  else wateringMultiplier = 1;

  // Adjust based on location type
  let locationMultiplier = 1;
  switch (inputs.locationType) {
    case 'Ground':
      locationMultiplier = 0.8; // Ground retains more moisture
      break;
    case 'Cube':
      locationMultiplier = 1.2; // Cubes dry out faster
      break;
    case 'Bowl':
      locationMultiplier = 1.1; // Bowls dry out moderately
      break;
    case 'Cup':
      locationMultiplier = 1.3; // Small cups dry out quickly
      break;
  }

  // Adjust based on environment
  let environmentMultiplier = 1;
  if (inputs.environment === 'Outdoor') {
    environmentMultiplier = 1.3; // Outdoor plants need more water
  }

  const finalWatering = Math.max(1, Math.round(basePlant.watering * wateringMultiplier * locationMultiplier * environmentMultiplier));

  // Adjust light requirements based on environment
  let lightRequirement = basePlant.light;
  if (inputs.environment === 'Indoor') {
    lightRequirement = lightRequirement.replace('direct', 'bright indirect');
  }

  // Adjust temperature based on environment
  let temperature = basePlant.temperature;
  if (inputs.environment === 'Outdoor') {
    // Outdoor plants can handle wider temperature ranges
    temperature = temperature.replace('65-75°F', '60-80°F');
  }

  // Adjust humidity based on environment
  let humidity = basePlant.humidity;
  if (inputs.environment === 'Outdoor') {
    humidity = humidity.replace('Moderate', 'Variable');
  }

  return {
    light: lightRequirement,
    watering: finalWatering,
    soilStatus: basePlant.soilStatus,
    temperature: temperature,
    humidity: humidity
  };
};
