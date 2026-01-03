import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { CheckIn, Goal, PulseScore, User, UserStats } from '@/src/types/api';
import { authAPI } from '@/src/api/auth';
import { profileAPI } from '@/src/api/profile';
import { pulseScoreAPI } from '@/src/api/pulseScore';
import { checkInAPI } from '@/src/api/checkin';
import { goalsAPI } from '@/src/api/goals';


const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

// ==================== CONSTANTS ====================

const COLORS = {
  primary: '#1a2c5b',
  secondary: '#4fb3b4',
  accent: '#6bcf9b',
  accentPurple: '#b8a4f5',
  white: '#FFFFFF',
  background: '#f8f9ff',
  backgroundAlt: '#f0f9f9',
  textPrimary: '#1a2c5b',
  textSecondary: '#5a6b8c',
  textLight: '#8a9bb8',
  cardBorder: 'rgba(79, 179, 180, 0.12)',
  gridLine: 'rgba(79, 179, 180, 0.08)',
  shadow: 'rgba(26, 44, 91, 0.08)',
};

const FONTS = {
  titleLarge: 32,
  titleMedium: 24,
  titleSmall: 20,
  textXLarge: 18,
  textLarge: 16,
  textMedium: 14,
  textSmall: 12,
  textTiny: 10,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

// ==================== FALLBACK DATA ====================

const AI_PREDICTIONS = [
  {
    id: '1',
    title: 'Sleep Quality',
    prediction: 'Optimal tonight',
    detail: 'Based on your activity and stress levels',
    confidence: 92,
    icon: 'moon-outline',
    color: '#b8a4f5',
  },
  {
    id: '2',
    title: 'Energy Levels',
    prediction: 'Peak at 2 PM',
    detail: 'Best time for important tasks',
    confidence: 85,
    icon: 'flash-outline',
    color: '#6bcf9b',
  },
  {
    id: '3',
    title: 'Stress Risk',
    prediction: 'Low this week',
    detail: 'Your routine is working well',
    confidence: 78,
    icon: 'shield-checkmark-outline',
    color: '#4fb3b4',
  },
];

const RECOMMENDED_ACTIVITIES = [
  {
    id: '1',
    title: 'Breathing Exercise',
    duration: '5 min',
    icon: 'flower-outline',
    color: '#b8a4f5',
    category: 'Mindfulness',
  },
  {
    id: '2',
    title: 'Evening Walk',
    duration: '15 min',
    icon: 'walk-outline',
    color: '#6bcf9b',
    category: 'Physical',
  },
  {
    id: '3',
    title: 'Gratitude Journal',
    duration: '10 min',
    icon: 'book-outline',
    color: '#4fb3b4',
    category: 'Mental',
  },
];

// ==================== MAIN COMPONENT ====================

export default function DashboardScreen() {
  // ==================== STATE ====================
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // User data
  const [user, setUser] = useState<User | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  // Pulse score data
  const [todayPulseScore, setTodayPulseScore] = useState<PulseScore | null>(null);
  const [weeklyTrends, setWeeklyTrends] = useState<any[]>([]);

  // Check-in data
  const [todayCheckIn, setTodayCheckIn] = useState<CheckIn | null>(null);

  // Goals data
  const [userGoals, setUserGoals] = useState<Goal[]>([]);

  // Health metrics (calculated from check-in)
  const [healthMetrics, setHealthMetrics] = useState<any[]>([]);

  // ==================== EFFECTS ====================

  useEffect(() => {
    initializeDashboard();
  }, []);

  // ==================== API FUNCTIONS ====================

  const initializeDashboard = async () => {
    setIsLoading(true);

    try {
      // 1. Vérifier l'authentification
      console.log('🔐 Checking authentication...');
      const token = await SecureStore.getItemAsync('authToken');

      if (!token) {
        console.error('❌ No token found - redirecting to login');
        Alert.alert(
          'Authentication Required',
          'Please login to continue.',
          [
            {
              text: 'Go to Login',
              onPress: () => router.replace('/(auth)/Auth'),
            },
          ]
        );
        return;
      }

      console.log('✅ Token found');
      setIsAuthenticated(true);

      // 2. Charger toutes les données
      await Promise.all([
        fetchUserData(),
        fetchPulseScoreData(),
        fetchCheckInData(),
        fetchGoalsData(),
      ]);

    } catch (error: any) {
      console.error('❌ Dashboard initialization error:', error);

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
        Alert.alert('Error', 'Failed to load dashboard. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      console.log('👤 Fetching user data...');
      
      // Get user info
      const userResponse = await authAPI.me();
      setUser(userResponse.user);
      console.log('✅ User data loaded:', userResponse.user.name);

      // Get user stats
      const statsResponse = await profileAPI.getStats();
      setUserStats(statsResponse);
      console.log('✅ User stats loaded');

    } catch (error: any) {
      console.error('❌ Error fetching user data:', error);
      throw error;
    }
  };

  const fetchPulseScoreData = async () => {
    try {
      console.log('📊 Fetching pulse score data...');

      // Get today's pulse score
      const todayResponse = await pulseScoreAPI.getToday();
      setTodayPulseScore(todayResponse.score);
      console.log('✅ Today pulse score:', todayResponse.score?.total_score || 'No score');

      // Get weekly trends
      const trendsResponse = await pulseScoreAPI.getTrends(7);
      setWeeklyTrends(trendsResponse.data);
      console.log('✅ Weekly trends loaded:', trendsResponse.data.length, 'days');

    } catch (error: any) {
      console.error('❌ Error fetching pulse score:', error);
      // Don't throw - allow dashboard to load even if pulse score fails
    }
  };

  const fetchCheckInData = async () => {
    try {
      console.log('📝 Fetching check-in data...');

      const checkInResponse = await checkInAPI.getToday();
      setTodayCheckIn(checkInResponse.check_in);
      console.log('✅ Today check-in:', checkInResponse.has_checked_in ? 'Yes' : 'No');

      // Calculate health metrics from check-in
      if (checkInResponse.check_in) {
        calculateHealthMetrics(checkInResponse.check_in);
      }

    } catch (error: any) {
      console.error('❌ Error fetching check-in:', error);
      // Don't throw - allow dashboard to load
    }
  };

  const fetchGoalsData = async () => {
    try {
      console.log('🎯 Fetching goals data...');

      const goalsResponse = await goalsAPI.getUserGoals();
      setUserGoals(goalsResponse);
      console.log('✅ User goals loaded:', goalsResponse.length);

    } catch (error: any) {
      console.error('❌ Error fetching goals:', error);
      // Don't throw
    }
  };

  const calculateHealthMetrics = (checkIn: CheckIn) => {
    const metrics = [
      {
        id: '1',
        title: 'Sleep',
        value: checkIn.sleep_hours || '0',
        unit: 'hrs',
        icon: 'moon',
        color: '#b8a4f5',
        gradient: ['rgba(184, 164, 245, 0.2)', 'rgba(184, 164, 245, 0.05)'],
        trend: '+12%',
        trendUp: true,
        subtitle: 'Last night',
      },
      {
        id: '2',
        title: 'Mood',
        value: getMoodScore(checkIn.mood),
        unit: '/10',
        icon: 'happy',
        color: '#6bcf9b',
        gradient: ['rgba(107, 207, 155, 0.2)', 'rgba(107, 207, 155, 0.05)'],
        trend: '+5%',
        trendUp: true,
        subtitle: 'Today',
      },
      {
        id: '3',
        title: 'Stress',
        value: checkIn.stress_level?.toString() || '0',
        unit: '/10',
        icon: 'water',
        color: '#4fb3b4',
        gradient: ['rgba(79, 179, 180, 0.2)', 'rgba(79, 179, 180, 0.05)'],
        trend: '-8%',
        trendUp: false,
        subtitle: 'Current',
      },
      {
        id: '4',
        title: 'Energy',
        value: checkIn.energy_level?.toString() || '0',
        unit: '/10',
        icon: 'flash',
        color: '#6bcf9b',
        gradient: ['rgba(107, 207, 155, 0.2)', 'rgba(107, 207, 155, 0.05)'],
        trend: '+15%',
        trendUp: true,
        subtitle: 'Today',
      },
    ];

    setHealthMetrics(metrics);
  };

  const getMoodScore = (mood: string): string => {
    const moodScores: Record<string, string> = {
      great: '10',
      good: '8',
      okay: '6',
      low: '4',
      difficult: '2',
    };
    return moodScores[mood] || '5';
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await initializeDashboard();
    setIsRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  // ==================== LOADING STATE ====================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading your wellness data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle" size={64} color={COLORS.accent} />
          <Text style={styles.errorText}>Authentication required</Text>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace('/(auth)/Auth')}
          >
            <Text style={styles.primaryButtonText}>Go to Login</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ==================== RENDER METHODS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.userName}>{user.name}</Text>
      </View>
      <View style={styles.headerRight}>
        <Pressable style={styles.headerButton}>
          <Ionicons name="search-outline" size={22} color={COLORS.primary} />
        </Pressable>
        <Pressable style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
          <View style={styles.notificationDot} />
        </Pressable>
      </View>
    </View>
  );

  const renderPulseScore = () => {
    const score = todayPulseScore?.total_score || 0;
    const status = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Attention';
    const streakDays = userStats?.current_streak || 0;

    return (
      <View style={styles.pulseSection}>
        <LinearGradient
          colors={['#FFFFFF', 'rgba(107, 207, 155, 0.03)']}
          style={styles.pulseCard}
        >
          <View style={styles.gridOverlay} />

          <View style={styles.pulseHeader}>
            <Text style={styles.pulseTitle}>Your Wellness Pulse</Text>
            <Pressable style={styles.pulseInfoButton}>
              <Ionicons name="information-circle-outline" size={20} color={COLORS.textLight} />
            </Pressable>
          </View>

          <View style={styles.pulseContent}>
            <View style={styles.gaugeContainer}>
              <View style={styles.gaugeBackground}>
                <View style={styles.gaugeMidLayer}>
                  <View style={styles.gaugeCenter}>
                    <Text style={styles.pulseScore}>{score}</Text>
                    <Text style={styles.pulseStatus}>{status}</Text>
                  </View>
                </View>
              </View>
              <View style={[styles.gaugeArc, { transform: [{ rotate: '-45deg' }] }]} />
            </View>

            <View style={styles.pulseStatsContainer}>
              <View style={styles.pulseStat}>
                <View style={styles.pulseStatIcon}>
                  <Ionicons name="trending-up" size={16} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.pulseStatValue}>
                    {todayPulseScore?.trend === 'up' ? '+' : todayPulseScore?.trend === 'down' ? '-' : ''}
                    {Math.abs(score - 70)}
                  </Text>
                  <Text style={styles.pulseStatLabel}>vs last week</Text>
                </View>
              </View>
              <View style={styles.pulseStatDivider} />
              <View style={styles.pulseStat}>
                <View style={styles.pulseStatIcon}>
                  <Ionicons name="flame" size={16} color={COLORS.secondary} />
                </View>
                <View>
                  <Text style={styles.pulseStatValue}>{streakDays}</Text>
                  <Text style={styles.pulseStatLabel}>day streak</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderHealthMetrics = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Health Metrics</Text>
        <Pressable style={styles.seeAllButton}>
          <Text style={styles.seeAllText}>See All</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.secondary} />
        </Pressable>
      </View>

      {healthMetrics.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="fitness-outline" size={48} color={COLORS.textLight} />
          <Text style={styles.emptyStateText}>Complete your daily check-in to see metrics</Text>
          <Pressable style={styles.checkInButton}>
            <Text style={styles.checkInButtonText}>Check In Now</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.metricsGrid}>
          {healthMetrics.map((metric) => (
            <Pressable key={metric.id} style={styles.metricCard}>
              <LinearGradient colors={metric.gradient} style={styles.metricGradient}>
                <View style={[styles.metricIconBadge, { backgroundColor: metric.color }]}>
                  <Ionicons name={metric.icon as any} size={22} color={COLORS.white} />
                </View>

                <Text style={styles.metricTitle}>{metric.title}</Text>
                <Text style={styles.metricSubtitle}>{metric.subtitle}</Text>

                <View style={styles.metricValueContainer}>
                  <Text style={styles.metricValue}>{metric.value}</Text>
                  <Text style={styles.metricUnit}>{metric.unit}</Text>
                </View>

                <View
                  style={[
                    styles.metricTrendBadge,
                    { backgroundColor: metric.trendUp ? 'rgba(107, 207, 155, 0.15)' : 'rgba(255, 107, 107, 0.15)' },
                  ]}
                >
                  <Ionicons
                    name={metric.trendUp ? 'arrow-up' : 'arrow-down'}
                    size={12}
                    color={metric.trendUp ? COLORS.accent : '#ff6b6b'}
                  />
                  <Text
                    style={[
                      styles.metricTrendText,
                      { color: metric.trendUp ? COLORS.accent : '#ff6b6b' },
                    ]}
                  >
                    {metric.trend}
                  </Text>
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );

  const renderWeeklyTrend = () => {
    const trendData = weeklyTrends.length > 0
      ? weeklyTrends.map((item, index) => ({
          day: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
          value: item.total,
          label: new Date(item.date).toLocaleDateString('en-US', { weekday: 'narrow' }),
        }))
      : [];

    if (trendData.length === 0) {
      return null;
    }

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>7-Day Wellness Trend</Text>
            <Text style={styles.sectionSubtitle}>Your average pulse this week</Text>
          </View>
        </View>

        <View style={styles.trendCard}>
          <LinearGradient
            colors={['#FFFFFF', 'rgba(79, 179, 180, 0.02)']}
            style={styles.trendGradient}
          >
            <View style={styles.chartWrapper}>
              <View style={styles.yAxisLabels}>
                {['100', '75', '50', '25', '0'].map((label, index) => (
                  <Text key={index} style={styles.yAxisLabel}>
                    {label}
                  </Text>
                ))}
              </View>

              <View style={styles.chartContainer}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.gridLine, { top: `${i * 25}%` }]} />
                ))}

                <View style={styles.barsContainer}>
                  {trendData.map((data, index) => {
                    const isToday = index === trendData.length - 1;
                    return (
                      <View key={index} style={styles.barWrapper}>
                        <View style={styles.barColumn}>
                          <View
                            style={[
                              styles.bar,
                              {
                                height: `${data.value}%`,
                                backgroundColor: isToday ? COLORS.accent : COLORS.secondary,
                              },
                            ]}
                          />
                        </View>
                        <Text
                          style={[
                            styles.barLabel,
                            isToday && styles.barLabelToday,
                          ]}
                        >
                          {data.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  };

  const renderAIPredictions = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.aiHeaderLeft}>
          <MaterialCommunityIcons name="brain" size={22} color={COLORS.accentPurple} />
          <Text style={styles.sectionTitle}>AI Predictions</Text>
          <View style={styles.betaBadge}>
            <Text style={styles.betaBadgeText}>BETA</Text>
          </View>
        </View>
        <Pressable>
          <Text style={styles.seeAllText}>View All</Text>
        </Pressable>
      </View>

      <View style={styles.predictionsContainer}>
        {AI_PREDICTIONS.map((prediction) => (
          <Pressable key={prediction.id} style={styles.predictionCard}>
            <View style={[styles.predictionIcon, { backgroundColor: `${prediction.color}20` }]}>
              <Ionicons name={prediction.icon as any} size={24} color={prediction.color} />
            </View>

            <View style={styles.predictionContent}>
              <Text style={styles.predictionTitle}>{prediction.title}</Text>
              <Text style={styles.predictionText}>{prediction.prediction}</Text>
              <Text style={styles.predictionDetail}>{prediction.detail}</Text>

              <View style={styles.confidenceContainer}>
                <View style={styles.confidenceBar}>
                  <View
                    style={[
                      styles.confidenceFill,
                      {
                        width: `${prediction.confidence}%`,
                        backgroundColor: prediction.color,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.confidenceText}>{prediction.confidence}%</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderDailyGoal = () => {
    const activeGoals = userGoals.filter(g => g.pivot?.status === 'active');
    const totalGoals = activeGoals.length;
    const completedGoals = activeGoals.filter(g => (g.pivot?.progress || 0) >= 100).length;
    const progress = totalGoals > 0 ? completedGoals / totalGoals : 0;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Goals Progress</Text>
          <Text style={styles.progressCount}>
            {completedGoals}/{totalGoals}
          </Text>
        </View>

        <View style={styles.goalCard}>
          <View style={styles.goalProgressBar}>
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.goalProgressFill, { width: `${progress * 100}%` }]}
            />
          </View>

          <View style={styles.activitiesList}>
            {activeGoals.slice(0, 3).map((goal) => (
              <View key={goal.id} style={styles.activityRow}>
                <View
                  style={[
                    styles.activityCheckbox,
                    (goal.pivot?.progress || 0) >= 100 && styles.activityCheckboxChecked,
                  ]}
                >
                  {(goal.pivot?.progress || 0) >= 100 && (
                    <Ionicons name="checkmark" size={14} color={COLORS.white} />
                  )}
                </View>
                <View style={styles.activityInfo}>
                  <Text
                    style={[
                      styles.activityTitle,
                      (goal.pivot?.progress || 0) >= 100 && styles.activityTitleCompleted,
                    ]}
                  >
                    {goal.name}
                  </Text>
                  <Text style={styles.activityTime}>{goal.pivot?.progress || 0}% complete</Text>
                </View>
              </View>
            ))}
          </View>

          {totalGoals > 3 && (
            <Pressable style={styles.viewAllActivities}>
              <Text style={styles.viewAllText}>View all {totalGoals} goals</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.secondary} />
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  const renderRecommendations = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recommended for You</Text>
        <Pressable>
          <Text style={styles.seeAllText}>More</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.recommendationsScroll}
      >
        {RECOMMENDED_ACTIVITIES.map((activity) => (
          <Pressable key={activity.id} style={styles.recommendationCard}>
            <View style={[styles.recommendationIcon, { backgroundColor: `${activity.color}20` }]}>
              <Ionicons name={activity.icon as any} size={28} color={activity.color} />
            </View>
            <View style={styles.recommendationContent}>
              <Text style={styles.recommendationCategory}>{activity.category}</Text>
              <Text style={styles.recommendationTitle}>{activity.title}</Text>
              <View style={styles.recommendationFooter}>
                <Ionicons name="time-outline" size={14} color={COLORS.textLight} />
                <Text style={styles.recommendationDuration}>{activity.duration}</Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <View style={styles.quickActionsGrid}>
        <Pressable style={styles.quickActionCard}>
          <LinearGradient
            colors={[COLORS.accent, '#5ab889']}
            style={styles.quickActionGradient}
          >
            <Ionicons name="create-outline" size={28} color={COLORS.white} />
            <Text style={styles.quickActionText}>Check-In</Text>
          </LinearGradient>
        </Pressable>

        <Pressable style={styles.quickActionCard} onPress={() => router.push('/(auth)/Coaching')}>
          <View style={styles.quickActionSecondary}>
            <MaterialCommunityIcons name="robot-outline" size={28} color={COLORS.secondary} />
            <Text style={styles.quickActionTextSecondary}>AI Coach</Text>
          </View>
        </Pressable>

        <Pressable style={styles.quickActionCard} onPress={() => router.push('/(auth)/Community')}>
          <View style={styles.quickActionSecondary}>
            <Ionicons name="people-outline" size={28} color={COLORS.accentPurple} />
            <Text style={styles.quickActionTextSecondary}>Community</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      {renderHeader()}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[COLORS.accent]}
            tintColor={COLORS.accent}
          />
        }
      >
        {renderPulseScore()}
        {renderHealthMetrics()}
        {renderWeeklyTrend()}
        {renderAIPredictions()}
        {renderDailyGoal()}
        {renderRecommendations()}
        {renderQuickActions()}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ==================== STYLES (identiques) ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  // Loading/Error states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
  },
  errorText: {
    marginTop: 16,
    fontSize: FONTS.textLarge,
    color: COLORS.textPrimary,
    fontWeight: FONTS.weightSemiBold,
  },
  primaryButton: {
    marginTop: 24,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // Empty states
  emptyState: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  checkInButton: {
    marginTop: 16,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  checkInButtonText: {
    color: COLORS.white,
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // ... (tous les autres styles identiques à votre code original)
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    fontWeight: FONTS.weightRegular,
    marginBottom: 2,
  },
  userName: {
    fontSize: FONTS.titleMedium,
    color: COLORS.textPrimary,
    fontWeight: FONTS.weightBold,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff6b6b',
  },
  pulseSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  pulseCard: {
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 4,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.4,
  },
  pulseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  pulseTitle: {
    fontSize: FONTS.textXLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  pulseInfoButton: {
    padding: 4,
  },
  pulseContent: {
    alignItems: 'center',
  },
  gaugeContainer: {
    position: 'relative',
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  gaugeBackground: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(79, 179, 180, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeMidLayer: {
    width: 145,
    height: 145,
    borderRadius: 72.5,
    backgroundColor: 'rgba(107, 207, 155, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeCenter: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  pulseScore: {
    fontSize: 42,
    fontWeight: FONTS.weightBold,
    color: COLORS.accent,
    lineHeight: 48,
  },
  pulseStatus: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
    marginTop: -4,
  },
  gaugeArc: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 7,
    borderColor: COLORS.accent,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  pulseStatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(79, 179, 180, 0.08)',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
  },
  pulseStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pulseStatIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseStatValue: {
    fontSize: FONTS.textXLarge,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  pulseStatLabel: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  pulseStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.cardBorder,
    marginHorizontal: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  sectionSubtitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    marginTop: 2,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    width: CARD_WIDTH,
    borderRadius: 24,
    overflow: 'hidden',
  },
  metricGradient: {
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 24,
    minHeight: 160,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  metricIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  metricSubtitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  metricValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    lineHeight: 36,
  },
  metricUnit: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  metricTrendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  metricTrendText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
  },
  trendCard: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  trendGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 24,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  chartWrapper: {
    flexDirection: 'row',
    height: 200,
  },
  yAxisLabels: {
    width: 32,
    justifyContent: 'space-between',
    paddingRight: 8,
    paddingTop: 4,
    paddingBottom: 24,
  },
  yAxisLabel: {
    fontSize: FONTS.textTiny,
    color: COLORS.textLight,
    fontWeight: FONTS.weightMedium,
  },
  chartContainer: {
    flex: 1,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: COLORS.gridLine,
  },
  barsContainer: {
    flexDirection: 'row',
    height: '100%',
    alignItems: 'flex-end',
    gap: 6,
    paddingBottom: 20,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  barColumn: {
    width: '100%',
    height: '85%',
    justifyContent: 'flex-end',
    marginBottom: 6,
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    minHeight: 8,
  },
  barLabel: {
    fontSize: FONTS.textTiny,
    color: COLORS.textLight,
    fontWeight: FONTS.weightMedium,
  },
  barLabelToday: {
    color: COLORS.accent,
    fontWeight: FONTS.weightBold,
  },
  aiHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  betaBadge: {
    backgroundColor: 'rgba(184, 164, 245, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  betaBadgeText: {
    fontSize: FONTS.textTiny,
    fontWeight: FONTS.weightBold,
    color: COLORS.accentPurple,
    letterSpacing: 0.5,
  },
  predictionsContainer: {
    gap: 12,
  },
  predictionCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  predictionIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  predictionContent: {
    flex: 1,
  },
  predictionTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  predictionText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  predictionDetail: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    marginBottom: 10,
  },
  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  confidenceBar: {
    flex: 1,
    height: 5,
    backgroundColor: 'rgba(79, 179, 180, 0.15)',
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  confidenceText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textLight,
    width: 36,
  },
  progressCount: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightBold,
    color: COLORS.accent,
  },
  goalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  goalProgressBar: {
    height: 10,
    backgroundColor: 'rgba(79, 179, 180, 0.12)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 20,
  },
  goalProgressFill: {
    height: '100%',
    borderRadius: 5,
  },
  activitiesList: {
    gap: 14,
    marginBottom: 16,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityCheckboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  activityTitleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  activityTime: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
  },
  viewAllActivities: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    gap: 4,
  },
  viewAllText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  recommendationsScroll: {
    gap: 12,
    paddingRight: 20,
  },
  recommendationCard: {
    width: 160,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  recommendationIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  recommendationContent: {
    gap: 6,
  },
  recommendationCategory: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recommendationTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  recommendationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  recommendationDuration: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    fontWeight: FONTS.weightMedium,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  quickActionGradient: {
    paddingVertical: 20,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 8,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionSecondary: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    paddingVertical: 20,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 8,
    borderRadius: 20,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  quickActionText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
  quickActionTextSecondary: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  bottomSpacing: {
    height: 40,
  },
});