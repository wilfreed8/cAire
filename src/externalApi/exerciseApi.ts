/**
 * Exercise API Service
 * Intégration avec ExerciseDB (RapidAPI) pour les exercices physiques
 */

import axios from 'axios';

// ==================== CONFIGURATION ====================

const EXERCISEDB_API_KEY = process.env.EXPO_PUBLIC_EXERCISEDB_API_KEY || '';
const EXERCISEDB_BASE_URL = 'https://exercisedb.p.rapidapi.com';

const exerciseClient = axios.create({
  baseURL: EXERCISEDB_BASE_URL,
  headers: {
    'X-RapidAPI-Key': EXERCISEDB_API_KEY,
    'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com',
  },
});

// ==================== TYPES ====================

export interface Exercise {
  bodyPart: string;
  equipment: string;
  gifUrl: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles: string[];
  instructions: string[];
}

export interface ExerciseByBodyPart {
  bodyPart: string;
  exercises: Exercise[];
}

// ==================== API METHODS ====================

export const exerciseAPI = {
  /**
   * Get all exercises
   */
  getAllExercises: async (limit = 100, offset = 0): Promise<Exercise[]> => {
    try {
      console.log('🏋️ Fetching all exercises...');
      const response = await exerciseClient.get<Exercise[]>(
        `/exercises?limit=${limit}&offset=${offset}`
      );
      console.log('✅ Exercises fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercises:', error);
      throw error;
    }
  },

  /**
   * Get exercise by ID
   */
  getExerciseById: async (id: string): Promise<Exercise> => {
    try {
      console.log('🏋️ Fetching exercise:', id);
      const response = await exerciseClient.get<Exercise>(`/exercises/exercise/${id}`);
      console.log('✅ Exercise fetched:', response.data.name);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercise:', error);
      throw error;
    }
  },

  /**
   * Get exercises by body part
   */
  getExercisesByBodyPart: async (bodyPart: string): Promise<Exercise[]> => {
    try {
      console.log('🏋️ Fetching exercises for:', bodyPart);
      const response = await exerciseClient.get<Exercise[]>(`/exercises/bodyPart/${bodyPart}`);
      console.log('✅ Exercises fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercises by body part:', error);
      throw error;
    }
  },

  /**
   * Get exercises by target muscle
   */
  getExercisesByTarget: async (target: string): Promise<Exercise[]> => {
    try {
      console.log('🏋️ Fetching exercises for target:', target);
      const response = await exerciseClient.get<Exercise[]>(`/exercises/target/${target}`);
      console.log('✅ Exercises fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercises by target:', error);
      throw error;
    }
  },

  /**
   * Get exercises by equipment
   */
  getExercisesByEquipment: async (equipment: string): Promise<Exercise[]> => {
    try {
      console.log('🏋️ Fetching exercises for equipment:', equipment);
      const response = await exerciseClient.get<Exercise[]>(`/exercises/equipment/${equipment}`);
      console.log('✅ Exercises fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching exercises by equipment:', error);
      throw error;
    }
  },

  /**
   * Get list of body parts
   */
  getBodyPartList: async (): Promise<string[]> => {
    try {
      console.log('🏋️ Fetching body parts list...');
      const response = await exerciseClient.get<string[]>('/exercises/bodyPartList');
      console.log('✅ Body parts fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching body parts list:', error);
      throw error;
    }
  },

  /**
   * Get list of target muscles
   */
  getTargetList: async (): Promise<string[]> => {
    try {
      console.log('🏋️ Fetching target muscles list...');
      const response = await exerciseClient.get<string[]>('/exercises/targetList');
      console.log('✅ Target muscles fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching target muscles list:', error);
      throw error;
    }
  },

  /**
   * Get list of equipment
   */
  getEquipmentList: async (): Promise<string[]> => {
    try {
      console.log('🏋️ Fetching equipment list...');
      const response = await exerciseClient.get<string[]>('/exercises/equipmentList');
      console.log('✅ Equipment list fetched:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error fetching equipment list:', error);
      throw error;
    }
  },

  /**
   * Search exercises by name
   */
  searchExercises: async (query: string): Promise<Exercise[]> => {
    try {
      console.log('🔍 Searching exercises:', query);
      const response = await exerciseClient.get<Exercise[]>(`/exercises/name/${query}`);
      console.log('✅ Search results:', response.data.length);
      return response.data;
    } catch (error) {
      console.error('❌ Error searching exercises:', error);
      throw error;
    }
  },
};

// ==================== FALLBACK DATA (pour développement sans API key) ====================

export const FALLBACK_EXERCISES: Exercise[] = [
  {
    bodyPart: 'chest',
    equipment: 'barbell',
    gifUrl: 'https://v2.exercisedb.io/image/example1.gif',
    id: '0001',
    name: 'Barbell Bench Press',
    target: 'pectorals',
    secondaryMuscles: ['triceps', 'shoulders'],
    instructions: [
      'Lie on a flat bench with your feet flat on the ground',
      'Grip the bar slightly wider than shoulder-width',
      'Lower the bar to your chest',
      'Press the bar back up to starting position',
    ],
  },
  {
    bodyPart: 'back',
    equipment: 'body weight',
    gifUrl: 'https://v2.exercisedb.io/image/example2.gif',
    id: '0002',
    name: 'Pull-ups',
    target: 'lats',
    secondaryMuscles: ['biceps', 'shoulders'],
    instructions: [
      'Hang from a pull-up bar with palms facing away',
      'Pull yourself up until chin is above the bar',
      'Lower yourself back to starting position',
      'Repeat for desired reps',
    ],
  },
  {
    bodyPart: 'legs',
    equipment: 'barbell',
    gifUrl: 'https://v2.exercisedb.io/image/example3.gif',
    id: '0003',
    name: 'Barbell Squat',
    target: 'quads',
    secondaryMuscles: ['glutes', 'hamstrings', 'core'],
    instructions: [
      'Position barbell on upper back',
      'Stand with feet shoulder-width apart',
      'Lower down by bending knees and hips',
      'Push through heels to return to start',
    ],
  },
];

/**
 * Get exercises with fallback
 */
export const getExercisesWithFallback = async (): Promise<Exercise[]> => {
  if (!EXERCISEDB_API_KEY) {
    console.warn('⚠️ No ExerciseDB API key, using fallback data');
    return FALLBACK_EXERCISES;
  }

  try {
    return await exerciseAPI.getAllExercises(20);
  } catch (error) {
    console.warn('⚠️ ExerciseDB API error, using fallback data');
    return FALLBACK_EXERCISES;
  }
};
