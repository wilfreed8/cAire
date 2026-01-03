/**
 * Nutrition API Service
 * Intégration avec Nutritionix API pour les données nutritionnelles
 */

import axios from 'axios';

// ==================== CONFIGURATION ====================

const NUTRITIONIX_APP_ID = process.env.EXPO_PUBLIC_NUTRITIONIX_APP_ID || '';
const NUTRITIONIX_API_KEY = process.env.EXPO_PUBLIC_NUTRITIONIX_API_KEY || '';
const NUTRITIONIX_BASE_URL = 'https://trackapi.nutritionix.com/v2';

const nutritionClient = axios.create({
  baseURL: NUTRITIONIX_BASE_URL,
  headers: {
    'x-app-id': NUTRITIONIX_APP_ID,
    'x-app-key': NUTRITIONIX_API_KEY,
    'Content-Type': 'application/json',
  },
});

// ==================== TYPES ====================

export interface NutrientInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface FoodItem {
  food_name: string;
  serving_qty: number;
  serving_unit: string;
  serving_weight_grams: number;
  nf_calories: number;
  nf_total_fat: number;
  nf_saturated_fat?: number;
  nf_cholesterol?: number;
  nf_sodium: number;
  nf_total_carbohydrate: number;
  nf_dietary_fiber: number;
  nf_sugars: number;
  nf_protein: number;
  nf_potassium?: number;
  nf_p?: number;
  photo?: {
    thumb: string;
    highres?: string;
  };
}

export interface NutritionResponse {
  foods: FoodItem[];
}

export interface InstantSearchItem {
  food_name: string;
  serving_unit: string;
  tag_name: string;
  serving_qty: number;
  common_type?: string;
  tag_id: string;
  photo?: {
    thumb: string;
  };
  locale: string;
}

// ==================== API METHODS ====================

export const nutritionAPI = {
  /**
   * Get nutritional information for a query
   */
  getNutritionInfo: async (query: string): Promise<FoodItem[]> => {
    try {
      console.log('🍎 Fetching nutrition info for:', query);
      const response = await nutritionClient.post<NutritionResponse>('/natural/nutrients', {
        query,
      });
      console.log('✅ Nutrition info fetched:', response.data.foods.length, 'items');
      return response.data.foods;
    } catch (error) {
      console.error('❌ Error fetching nutrition info:', error);
      throw error;
    }
  },

  /**
   * Search for food items
   */
  searchFood: async (query: string): Promise<InstantSearchItem[]> => {
    try {
      console.log('🔍 Searching food:', query);
      const response = await nutritionClient.get<{ common: InstantSearchItem[] }>(
        `/search/instant?query=${encodeURIComponent(query)}`
      );
      console.log('✅ Food search results:', response.data.common.length);
      return response.data.common;
    } catch (error) {
      console.error('❌ Error searching food:', error);
      throw error;
    }
  },

  /**
   * Get nutrition for exercise/activity
   */
  getExerciseCalories: async (query: string): Promise<any> => {
    try {
      console.log('🏃 Fetching exercise calories for:', query);
      const response = await nutritionClient.post('/natural/exercise', {
        query,
      });
      console.log('✅ Exercise calories fetched');
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercise calories:', error);
      throw error;
    }
  },
};

// ==================== FALLBACK DATA ====================

export const FALLBACK_FOODS: FoodItem[] = [
  {
    food_name: 'apple',
    serving_qty: 1,
    serving_unit: 'medium',
    serving_weight_grams: 182,
    nf_calories: 95,
    nf_total_fat: 0.3,
    nf_saturated_fat: 0.1,
    nf_cholesterol: 0,
    nf_sodium: 2,
    nf_total_carbohydrate: 25,
    nf_dietary_fiber: 4.4,
    nf_sugars: 19,
    nf_protein: 0.5,
    photo: {
      thumb: 'https://d2eawub7utcl6.cloudfront.net/images/nix-apple-grey.png',
    },
  },
  {
    food_name: 'banana',
    serving_qty: 1,
    serving_unit: 'medium',
    serving_weight_grams: 118,
    nf_calories: 105,
    nf_total_fat: 0.4,
    nf_saturated_fat: 0.1,
    nf_cholesterol: 0,
    nf_sodium: 1,
    nf_total_carbohydrate: 27,
    nf_dietary_fiber: 3.1,
    nf_sugars: 14,
    nf_protein: 1.3,
    photo: {
      thumb: 'https://d2eawub7utcl6.cloudfront.net/images/nix-banana-grey.png',
    },
  },
  {
    food_name: 'chicken breast',
    serving_qty: 100,
    serving_unit: 'g',
    serving_weight_grams: 100,
    nf_calories: 165,
    nf_total_fat: 3.6,
    nf_saturated_fat: 1,
    nf_cholesterol: 85,
    nf_sodium: 74,
    nf_total_carbohydrate: 0,
    nf_dietary_fiber: 0,
    nf_sugars: 0,
    nf_protein: 31,
    photo: {
      thumb: 'https://d2eawub7utcl6.cloudfront.net/images/nix-chicken-grey.png',
    },
  },
];

/**
 * Get nutrition with fallback
 */
export const getNutritionWithFallback = async (query: string): Promise<FoodItem[]> => {
  if (!NUTRITIONIX_APP_ID || !NUTRITIONIX_API_KEY) {
    console.warn('⚠️ No Nutritionix API credentials, using fallback data');
    return FALLBACK_FOODS.filter((food) =>
      food.food_name.toLowerCase().includes(query.toLowerCase())
    );
  }

  try {
    return await nutritionAPI.getNutritionInfo(query);
  } catch (error) {
    console.warn('⚠️ Nutritionix API error, using fallback data');
    return FALLBACK_FOODS;
  }
};
