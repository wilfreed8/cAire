import React, { useState, useEffect } from 'react'; // ⬅️ AJOUTÉ useEffect
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Alert,
  ActivityIndicator, // ⬅️ AJOUTÉ ActivityIndicator
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Goal, OnboardingSubmitData, MoodType } from '@/src/types/api'; // ⬅️ AJOUTÉ MoodType
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '@/src/api/auth';
import { onboardingAPI } from '@/src/api/Onboarding';
const { width } = Dimensions.get('window');

// ==================== CONSTANTS ====================

const COLORS = {
  primary: '#1a2c5b',
  secondary: '#4fb3b4',
  accent: '#6bcf9b',
  accentPurple: '#b8a4f5',
  white: '#FFFFFF',
  background: '#f8f9ff',
  textPrimary: '#1a2c5b',
  textSecondary: '#5a6b8c',
  textLight: '#8a9bb8',
  whiteOpacity10: 'rgba(255,255,255,0.1)',
  whiteOpacity20: 'rgba(255,255,255,0.2)',
  whiteOpacity30: 'rgba(255,255,255,0.3)',
  whiteOpacity70: 'rgba(255,255,255,0.7)',
};

const FONTS = {
  titleLarge: 32,
  titleMedium: 24,
  titleSmall: 20,
  textLarge: 18,
  textMedium: 16,
  textSmall: 14,
  textTiny: 12,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

// ==================== FALLBACK DATA ====================
const getDefaultGoals = (): Goal[] => [
  {
    id: 1,
    key: 'sleep',
    name: 'Better Sleep',
    icon: 'moon',
    color: '#b8a4f5',
    description: 'Improve sleep quality and duration',
    order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    key: 'stress',
    name: 'Reduce Stress',
    icon: 'leaf',
    color: '#6bcf9b',
    description: 'Manage stress and anxiety better',
    order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 3,
    key: 'mood',
    name: 'Boost Mood',
    icon: 'happy',
    color: '#4fb3b4',
    description: 'Enhance emotional well-being',
    order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 4,
    key: 'activity',
    name: 'Stay Active',
    icon: 'walk',
    color: '#6bcf9b',
    description: 'Increase physical activity',
    order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 5,
    key: 'mindfulness',
    name: 'Mindfulness',
    icon: 'flower',
    color: '#b8a4f5',
    description: 'Practice meditation and awareness',
    order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 6,
    key: 'social',
    name: 'Social Connection',
    icon: 'people',
    color: '#4fb3b4',
    description: 'Build meaningful relationships',
    order: 6,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', description: 'Little to no exercise' },
  { id: 'light', label: 'Lightly Active', description: '1-2 days/week' },
  { id: 'moderate', label: 'Moderately Active', description: '3-5 days/week' },
  { id: 'very', label: 'Very Active', description: '6-7 days/week' },
];

const SLEEP_HOURS = [
  { id: '4-5', label: '4-5 hours' },
  { id: '5-6', label: '5-6 hours' },
  { id: '6-7', label: '6-7 hours' },
  { id: '7-8', label: '7-8 hours' },
  { id: '8-9', label: '8-9 hours' },
  { id: '9+', label: '9+ hours' },
];

const STRESS_SOURCES = [
  { id: 'work', label: 'Work', icon: 'briefcase' },
  { id: 'relationships', label: 'Relationships', icon: 'people' },
  { id: 'health', label: 'Health', icon: 'fitness' },
  { id: 'finance', label: 'Finances', icon: 'cash' },
  { id: 'family', label: 'Family', icon: 'home' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

const MOOD_OPTIONS = [
  { id: 'great', label: 'Great', icon: '😊' },
  { id: 'good', label: 'Good', icon: '🙂' },
  { id: 'okay', label: 'Okay', icon: '😐' },
  { id: 'low', label: 'Low', icon: '😔' },
  { id: 'difficult', label: 'Difficult', icon: '😢' },
];

type OnboardingStep = 1 | 2 | 3 | 4 | 5;

// ==================== MAIN COMPONENT ====================

export default function OnboardingScreen() {
  // ==================== STATE ====================
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // Goals from API
  const [goals, setGoals] = useState<Goal[]>([]);
  
  // Form data
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [activityLevel, setActivityLevel] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [stressSources, setStressSources] = useState<string[]>([]);
  const [initialMood, setInitialMood] = useState<MoodType>('okay'); // ⬅️ AJOUTÉ
  const [initialStressLevel, setInitialStressLevel] = useState(5); // ⬅️ AJOUTÉ
  const [enableNotifications, setEnableNotifications] = useState(false);
  const [enableReminders, setEnableReminders] = useState(false);
  
  
  // ==================== API FUNCTIONS ====================

  useEffect(() => {
    initializeOnboarding();
  }, []);

  // ==================== INITIALIZATION ====================
  
  const initializeOnboarding = async () => {
    setIsLoading(true);
    
    try {
      // 1. Vérifier que l'utilisateur est authentifié
      console.log('🔐 Checking authentication...');
      const token = await SecureStore.getItemAsync('authToken');
      
      if (!token) {
        console.error('❌ No token found - redirecting to login');
        Alert.alert(
          'Authentication Required',
          'Please login first to continue.',
          [
            {
              text: 'Go to Login',
              onPress: () => router.replace('/(auth)/Auth'),
            },
          ]
        );
        return;
      }

      console.log('✅ Token found:', `${token.substring(0, 20)}...`);
      setIsAuthenticated(true);

      // 2. Vérifier que l'utilisateur existe
      try {
        const userResponse = await authAPI.me();
        console.log('✅ User authenticated:', userResponse.user.name);

        // 3. Charger les goals
        await fetchGoals();
      } catch (error: any) {
        console.error('❌ Authentication check failed:', error);
        
        if (error.status === 401) {
          Alert.alert(
            'Session Expired',
            'Your session has expired. Please login again.',
            [
              {
                text: 'Go to Login',
                onPress: () => {
                  SecureStore.deleteItemAsync('authToken');
                  router.replace('/(auth)/Auth');
                },
              },
            ]
          );
        } else {
          Alert.alert('Error', 'Failed to verify authentication. Please try again.');
        }
      }
    } catch (error: any) {
      console.error('❌ Initialization error:', error);
      Alert.alert('Error', 'Failed to initialize. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== API FUNCTIONS ====================
  
  const fetchGoals = async () => {
  try {
    console.log('🔍 About to fetch goals...');
    
    // Vérifier le token avant la requête
    const token = await SecureStore.getItemAsync('authToken');
    console.log('🔑 Token before request:', token ? 'EXISTS' : 'MISSING');
    
    console.log('📥 Calling onboardingAPI.getGoals()...');
    const response = await onboardingAPI.getGoals();
    
    console.log('✅ Goals response:', response);
    console.log('✅ Goals count:', response.goals.length);
    
    setGoals(response.goals);
  } catch (error: any) {
    console.error('❌ Full error object:', error);
    console.error('❌ Error status:', error.status);
    console.error('❌ Error message:', error.message);
    
    Alert.alert(
      'Warning',
      'Could not load goals from server. Using default options.',
      [{ text: 'OK' }]
    );
    
    setGoals(getDefaultGoals());
  }
};

  const submitOnboarding = async () => {
    // Vérifier l'authentification avant soumission
    const token = await SecureStore.getItemAsync('authToken');
    if (!token) {
      Alert.alert(
        'Authentication Required',
        'Your session has expired. Please login again.',
        [
          {
            text: 'Go to Login',
            onPress: () => router.replace('/(auth)/Auth'),
          },
        ]
      );
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Convertir sleep_hours en nombre
      const sleepHoursNum = sleepHours === '9+' ? 9 : parseInt(sleepHours.split('-')[0]) || 7;
      
      const onboardingData: OnboardingSubmitData = {
        selected_goals: selectedGoals,
        initial_mood: initialMood,
        initial_sleep_hours: sleepHoursNum,
        initial_stress_level: initialStressLevel,
        preferences: {
          name,
          age: parseInt(age),
          activity_level: activityLevel,
          sleep_hours: sleepHours,
          stress_sources: stressSources,
          enable_notifications: enableNotifications,
          enable_reminders: enableReminders,
        },
      };

      console.log('📤 Submitting onboarding data:', {
        selected_goals: onboardingData.selected_goals,
        initial_mood: onboardingData.initial_mood,
        has_preferences: !!onboardingData.preferences,
      });

      const response = await onboardingAPI.submitOnboarding(onboardingData);
      
      console.log('✅ Onboarding submitted successfully:', response);

      Alert.alert(
        'Success! 🎉',
        'Your profile has been set up successfully.',
        [
          {
            text: 'Continue',
            onPress: () => {
              router.replace('/(auth)/Dashboard');
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('❌ Error submitting onboarding:', error);
      
      // Gérer erreur 401 spécifiquement
      if (error.status === 401) {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please login again.',
          [
            {
              text: 'Go to Login',
              onPress: () => {
                SecureStore.deleteItemAsync('authToken');
                router.replace('/(auth)/Auth');
              },
            },
          ]
        );
        return;
      }

      let errorMessage = 'Could not save your profile. Please try again.';

      if (error.message) {
        errorMessage = error.message;
      }

      if (error.errors) {
        const errorsList = Object.entries(error.errors)
          .map(([field, messages]) => `• ${field}: ${(messages as string[]).join(', ')}`)
          .join('\n');
        errorMessage = `Please fix the following errors:\n\n${errorsList}`;
      }

      Alert.alert('Error', errorMessage, [{ text: 'OK' }]);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==================== HANDLERS ====================
  
  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((currentStep + 1) as OnboardingStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as OnboardingStep);
    }
  };

  const handleGoalToggle = (goalKey: string) => { // ⬅️ CORRIGÉ: goalKey au lieu de goalId
    setSelectedGoals((prev) =>
      prev.includes(goalKey)
        ? prev.filter((key) => key !== goalKey)
        : [...prev, goalKey]
    );
  };

  const handleStressSourceToggle = (sourceId: string) => {
    setStressSources((prev) =>
      prev.includes(sourceId)
        ? prev.filter((id) => id !== sourceId)
        : [...prev, sourceId]
    );
  };

  const handleComplete = async () => { // ⬅️ CORRIGÉ: async
    await submitOnboarding();
  };

  // ==================== RENDER METHODS ====================

  const renderProgressIndicator = () => (
    <View style={styles.progressContainer}>
      {[1, 2, 3, 4, 5].map((step) => (
        <View key={step} style={styles.progressDotContainer}>
          {step <= currentStep ? (
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              style={styles.progressDotActive}
            />
          ) : (
            <View style={styles.progressDotInactive} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1Welcome = () => (
    <View style={styles.stepContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.welcomeIconContainer}>
          <LinearGradient
            colors={['rgba(107, 207, 155, 0.2)', 'rgba(79, 179, 180, 0.1)']}
            style={styles.welcomeIconGradient}
          >
            <MaterialCommunityIcons name="brain" size={64} color={COLORS.accent} />
          </LinearGradient>
        </View>

        <Text style={styles.stepTitle}>Welcome to MindWell</Text>
        <Text style={styles.stepSubtitle}>
          Your journey to better mental wellness starts here. We'll personalize your
          experience in just a few steps.
        </Text>

        <View style={styles.featuresContainer}>
          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(107, 207, 155, 0.15)' }]}>
              <Ionicons name="analytics" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Track Your Progress</Text>
              <Text style={styles.featureDescription}>
                Monitor your wellness journey with detailed insights
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(184, 164, 245, 0.15)' }]}>
              <MaterialCommunityIcons name="robot-outline" size={24} color={COLORS.accentPurple} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>AI-Powered Coaching</Text>
              <Text style={styles.featureDescription}>
                Get personalized recommendations and support
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: 'rgba(79, 179, 180, 0.15)' }]}>
              <Ionicons name="people" size={24} color={COLORS.secondary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Community Support</Text>
              <Text style={styles.featureDescription}>
                Connect with others on similar wellness journeys
              </Text>
            </View>
          </View>
        </View>
        
        <Pressable style={styles.primaryButton} onPress={handleNext}>
          <LinearGradient
            colors={[COLORS.accent, COLORS.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryButtonGradient}
          >
            <Text style={styles.primaryButtonText}>Let's Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </View>
  );

  const renderStep2Goals = () => (
    <View style={styles.stepContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.stepTitle}>What are your wellness goals?</Text>
        <Text style={styles.stepSubtitle}>
          Select all that apply. We'll personalize your experience based on your goals.
        </Text>

        {/* ⬅️ AJOUTÉ - Loading indicator */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.loadingText}>Loading goals...</Text>
          </View>
        ) : (
          <View style={styles.goalsGrid}>
            {goals.map((goal) => {
              const isSelected = selectedGoals.includes(goal.key); // ⬅️ CORRIGÉ: goal.key
              return (
                <Pressable
                  key={goal.id}
                  style={[
                    styles.goalCard,
                    isSelected && styles.goalCardSelected,
                  ]}
                  onPress={() => handleGoalToggle(goal.key)} // ⬅️ CORRIGÉ: goal.key
                >
                  <View
                    style={[
                      styles.goalIconContainer,
                      { backgroundColor: isSelected ? goal.color : `${goal.color}20` },
                    ]}
                  >
                    <Ionicons
                      name={goal.icon as any}
                      size={28}
                      color={isSelected ? COLORS.white : goal.color}
                    />
                  </View>
                  <Text style={[styles.goalTitle, isSelected && styles.goalTitleSelected]}>
                    {goal.name} {/* ⬅️ CORRIGÉ: goal.name au lieu de goal.title */}
                  </Text>
                  <Text style={styles.goalDescription}>{goal.description}</Text>
                  {isSelected && (
                    <View style={styles.goalCheckmark}>
                      <Ionicons name="checkmark-circle" size={24} color={COLORS.accent} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
        
        <View style={styles.buttonRow}>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Pressable
            style={[styles.nextButton, selectedGoals.length === 0 && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={selectedGoals.length === 0}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );

  const renderStep3Profile = () => (
    <View style={styles.stepContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.stepTitle}>Tell us about yourself</Text>
        <Text style={styles.stepSubtitle}>
          This helps us provide personalized insights and recommendations.
        </Text>

        <View style={styles.formContainer}>
          {/* Name Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>What should we call you?</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor={COLORS.textLight}
                value={name}
                onChangeText={setName}
              />
            </View>
          </View>

          {/* Age Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>How old are you?</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter your age"
                placeholderTextColor={COLORS.textLight}
                keyboardType="number-pad"
                value={age}
                onChangeText={setAge}
              />
            </View>
          </View>

          {/* Activity Level */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>What's your activity level?</Text>
            <View style={styles.optionsContainer}>
              {ACTIVITY_LEVELS.map((level) => (
                <Pressable
                  key={level.id}
                  style={[
                    styles.optionCard,
                    activityLevel === level.id && styles.optionCardSelected,
                  ]}
                  onPress={() => setActivityLevel(level.id)}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      activityLevel === level.id && styles.optionLabelSelected,
                    ]}
                  >
                    {level.label}
                  </Text>
                  <Text style={styles.optionDescription}>{level.description}</Text>
                  {activityLevel === level.id && (
                    <View style={styles.optionCheck}>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.accent} />
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* Sleep Hours */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>How many hours do you sleep per night?</Text>
            <View style={styles.chipsContainer}>
              {SLEEP_HOURS.map((hours) => (
                <Pressable
                  key={hours.id}
                  style={[
                    styles.chip,
                    sleepHours === hours.id && styles.chipSelected,
                  ]}
                  onPress={() => setSleepHours(hours.id)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      sleepHours === hours.id && styles.chipTextSelected,
                    ]}
                  >
                    {hours.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* ⬅️ AJOUTÉ - Initial Mood */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>How are you feeling today?</Text>
            <View style={styles.chipsContainer}>
              {MOOD_OPTIONS.map((mood) => (
                <Pressable
                  key={mood.id}
                  style={[
                    styles.chip,
                    initialMood === mood.id && styles.chipSelected,
                  ]}
                  onPress={() => setInitialMood(mood.id as MoodType)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      initialMood === mood.id && styles.chipTextSelected,
                    ]}
                  >
                    {mood.icon} {mood.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        
        <View style={styles.buttonRow}>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Pressable
            style={[
              styles.nextButton,
              (!name || !age || !activityLevel || !sleepHours) && styles.nextButtonDisabled,
            ]}
            onPress={handleNext}
            disabled={!name || !age || !activityLevel || !sleepHours}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );

  const renderStep4Preferences = () => (
    <View style={styles.stepContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.stepTitle}>Help us understand your challenges</Text>
        <Text style={styles.stepSubtitle}>
          What are your main sources of stress? Select all that apply.
        </Text>

        <View style={styles.stressSourcesGrid}>
          {STRESS_SOURCES.map((source) => {
            const isSelected = stressSources.includes(source.id);
            return (
              <Pressable
                key={source.id}
                style={[
                  styles.stressSourceCard,
                  isSelected && styles.stressSourceCardSelected,
                ]}
                onPress={() => handleStressSourceToggle(source.id)}
              >
                <View
                  style={[
                    styles.stressSourceIcon,
                    isSelected && styles.stressSourceIconSelected,
                  ]}
                >
                  <Ionicons
                    name={source.icon as any}
                    size={24}
                    color={isSelected ? COLORS.white : COLORS.secondary}
                  />
                </View>
                <Text
                  style={[
                    styles.stressSourceLabel,
                    isSelected && styles.stressSourceLabelSelected,
                  ]}
                >
                  {source.label}
                </Text>
                {isSelected && (
                  <View style={styles.stressSourceCheck}>
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.accent} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* ⬅️ AJOUTÉ - Stress Level Slider */}
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>
            Current stress level: {initialStressLevel}/10
          </Text>
          <View style={styles.sliderContainer}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) => (
              <Pressable
                key={level}
                style={[
                  styles.sliderButton,
                  initialStressLevel === level && styles.sliderButtonActive,
                ]}
                onPress={() => setInitialStressLevel(level)}
              >
                <Text
                  style={[
                    styles.sliderButtonText,
                    initialStressLevel === level && styles.sliderButtonTextActive,
                  ]}
                >
                  {level}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={24} color={COLORS.accent} />
          <Text style={styles.infoText}>
            Your responses are confidential and help us provide personalized support.
            You can update these anytime in settings.
          </Text>
        </View>
        
        <View style={styles.buttonRow}>
          <Pressable style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Pressable style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );

  const renderStep5Notifications = () => (
    <View style={styles.stepContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.finalIconContainer}>
          <LinearGradient
            colors={['rgba(107, 207, 155, 0.2)', 'rgba(79, 179, 180, 0.1)']}
            style={styles.finalIconGradient}
          >
            <Ionicons name="notifications" size={48} color={COLORS.accent} />
          </LinearGradient>
        </View>

        <Text style={styles.stepTitle}>Stay on track with reminders</Text>
        <Text style={styles.stepSubtitle}>
          Get gentle nudges to help you maintain your wellness routine.
        </Text>

        <View style={styles.notificationOptions}>
          <Pressable
            style={styles.toggleCard}
            onPress={() => setEnableNotifications(!enableNotifications)}
          >
            <View style={styles.toggleCardLeft}>
              <View style={[styles.toggleIcon, { backgroundColor: 'rgba(107, 207, 155, 0.15)' }]}>
                <Ionicons name="notifications" size={24} color={COLORS.accent} />
              </View>
              <View style={styles.toggleContent}>
                <Text style={styles.toggleTitle}>Daily Check-in Reminders</Text>
                <Text style={styles.toggleDescription}>
                  We'll remind you to log your wellness data daily
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.toggle,
                enableNotifications && styles.toggleActive,
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  enableNotifications && styles.toggleThumbActive,
                ]}
              />
            </View>
          </Pressable>

          <Pressable
            style={styles.toggleCard}
            onPress={() => setEnableReminders(!enableReminders)}
          >
            <View style={styles.toggleCardLeft}>
              <View style={[styles.toggleIcon, { backgroundColor: 'rgba(79, 179, 180, 0.15)' }]}>
                <Ionicons name="time" size={24} color={COLORS.secondary} />
              </View>
              <View style={styles.toggleContent}>
                <Text style={styles.toggleTitle}>Activity Reminders</Text>
                <Text style={styles.toggleDescription}>
                  Get reminders for meditation, exercise, and breaks
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.toggle,
                enableReminders && styles.toggleActive,
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  enableReminders && styles.toggleThumbActive,
                ]}
              />
            </View>
          </Pressable>
        </View>

        <View style={styles.privacyNote}>
          <Ionicons name="lock-closed" size={20} color={COLORS.textLight} />
          <Text style={styles.privacyText}>
            You can manage notification preferences anytime in settings.
          </Text>
        </View>
        
        <View style={styles.buttonRow}>
          <Pressable 
            style={styles.backButton} 
            onPress={handleBack}
            disabled={isSubmitting}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Pressable 
            style={styles.completeButton} 
            onPress={handleComplete}
            disabled={isSubmitting} 
          >
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.completeButtonGradient}
            >
              {/* ⬅️ AJOUTÉ - Loading indicator */}
              {isSubmitting ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.completeButtonText}>Complete Setup</Text>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {renderProgressIndicator()}

        {currentStep === 1 && renderStep1Welcome()}
        {currentStep === 2 && renderStep2Goals()}
        {currentStep === 3 && renderStep3Profile()}
        {currentStep === 4 && renderStep4Preferences()}
        {currentStep === 5 && renderStep5Notifications()}
      </View>
    </SafeAreaView>
  );
}

// ==================== STYLES (AJOUT) ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },

  // ========== PROGRESS INDICATOR ==========
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    gap: 8,
  },
  progressDotContainer: {
    flex: 1,
  },
  progressDotActive: {
    height: 4,
    borderRadius: 2,
  },
  progressDotInactive: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(79, 179, 180, 0.2)',
  },

  // ========== STEP CONTAINER ==========
  stepContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  stepTitle: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 32,
  },
  stepSubtitle: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
    paddingHorizontal: 10,
  },

  // ⬅️ AJOUTÉ - Loading
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
  },

  // ⬅️ AJOUTÉ - Slider
  sliderContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sliderButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  sliderButtonText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  sliderButtonTextActive: {
    color: COLORS.white,
  },

  // ... (reste des styles identiques)
  welcomeIconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  welcomeIconGradient: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuresContainer: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  goalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  goalCard: {
    width: (width - 52) / 2,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  goalCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(107, 207, 155, 0.05)',
    elevation: 5,
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  goalIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  goalTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  goalTitleSelected: {
    color: COLORS.accent,
  },
  goalDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  goalCheckmark: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  formContainer: {
    gap: 24,
  },
  inputGroup: {
    gap: 12,
  },
  inputLabel: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.15)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
  },
  optionsContainer: {
    gap: 10,
  },
  optionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(79, 179, 180, 0.15)',
    position: 'relative',
  },
  optionCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(107, 207, 155, 0.05)',
  },
  optionLabel: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  optionLabelSelected: {
    color: COLORS.accent,
  },
  optionDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },
  optionCheck: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.2)',
  },
  chipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  chipText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  chipTextSelected: {
    color: COLORS.white,
  },
  stressSourcesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  stressSourceCard: {
    width: (width - 64) / 3,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  stressSourceCardSelected: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(107, 207, 155, 0.05)',
  },
  stressSourceIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 179, 180, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stressSourceIconSelected: {
    backgroundColor: COLORS.secondary,
  },
  stressSourceLabel: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  stressSourceLabelSelected: {
    color: COLORS.accent,
  },
  stressSourceCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(107, 207, 155, 0.1)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  finalIconContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  finalIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationOptions: {
    gap: 16,
    marginBottom: 24,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  toggleCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toggleIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  toggleContent: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  toggleDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(79, 179, 180, 0.2)',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: COLORS.accent,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  privacyText: {
    flex: 1,
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    lineHeight: 18,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 16,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 24,
    marginBottom: 40,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.2)',
  },
  backButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textSecondary,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 16,
    gap: 8,
  },
  nextButtonDisabled: {
    backgroundColor: 'rgba(79, 179, 180, 0.3)',
  },
  nextButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
  completeButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  completeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  completeButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
});
