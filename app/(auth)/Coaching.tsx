/**
 * AI Coaching Hub
 * Page principale pour choisir un coach et gérer les sessions
 */

import { coachingAPI } from '@/src/api/coaching';
import { CoachingSession } from '@/src/types/api';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Dimensions,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';


const { width } = Dimensions.get('window');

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
  cardBorder: 'rgba(79, 179, 180, 0.15)',
  gridLine: 'rgba(79, 179, 180, 0.08)',
};

const FONTS = {
  titleLarge: 28,
  titleMedium: 22,
  titleSmall: 18,
  textLarge: 16,
  textMedium: 14,
  textSmall: 12,
  textTiny: 10,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

// ==================== AI COACHES ====================

const AI_COACHES = [
  {
    id: 'sleep',
    name: 'Sleep Coach',
    description: 'Improve your sleep quality',
    icon: 'moon',
    color: '#b8a4f5',
    gradient: ['#b8a4f5', '#9d88e0'],
    specialization: 'Sleep Optimization',
    availability: 'Available 24/7',
  },
  {
    id: 'stress',
    name: 'Stress Coach',
    description: 'Manage stress & anxiety',
    icon: 'leaf',
    color: '#6bcf9b',
    gradient: ['#6bcf9b', '#5ab889'],
    specialization: 'Stress Management',
    availability: 'Available 24/7',
  },
  {
    id: 'mood',
    name: 'Mood Coach',
    description: 'Enhance emotional wellness',
    icon: 'happy',
    color: '#4fb3b4',
    gradient: ['#4fb3b4', '#3fa0a1'],
    specialization: 'Emotional Health',
    availability: 'Available 24/7',
  },
  {
    id: 'activity',
    name: 'Fitness Coach',
    description: 'Stay active and healthy',
    icon: 'fitness',
    color: '#6bcf9b',
    gradient: ['#6bcf9b', '#5ab889'],
    specialization: 'Physical Wellness',
    availability: 'Available 24/7',
  },
];

// ==================== QUICK TOPICS ====================

const QUICK_TOPICS = [
  { id: '1', label: 'Sleep Better', icon: 'moon', coachId: 'sleep' },
  { id: '2', label: 'Reduce Anxiety', icon: 'shield-checkmark', coachId: 'stress' },
  { id: '3', label: 'Boost Energy', icon: 'flash', coachId: 'activity' },
  { id: '4', label: 'Improve Focus', icon: 'eye', coachId: 'mood' },
  { id: '5', label: 'Manage Stress', icon: 'leaf', coachId: 'stress' },
  { id: '6', label: 'Build Habits', icon: 'checkmark-circle', coachId: 'activity' },
];

// ==================== TODAY RECOMMENDATIONS ====================

const TODAY_RECOMMENDATIONS = [
  {
    id: '1',
    title: 'Morning Meditation',
    description: 'Start your day with a 10-minute guided meditation',
    duration: '10 min',
    icon: 'sunny',
    color: '#6bcf9b',
    coachId: 'mood',
    completed: false,
  },
  {
    id: '2',
    title: 'Breathing Exercise',
    description: 'Practice deep breathing to reduce stress',
    duration: '5 min',
    icon: 'leaf',
    color: '#4fb3b4',
    coachId: 'stress',
    completed: false,
  },
  {
    id: '3',
    title: 'Evening Wind Down',
    description: 'Prepare for restful sleep with relaxation techniques',
    duration: '15 min',
    icon: 'moon',
    color: '#b8a4f5',
    coachId: 'sleep',
    completed: false,
  },
];

// ==================== MAIN COMPONENT ====================

export default function AICoachingScreen() {
  // ==================== STATE ====================
  const [selectedCoach, setSelectedCoach] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSessions, setRecentSessions] = useState<CoachingSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);

  // ==================== EFFECTS ====================

  useEffect(() => {
    loadRecentSessions();
  }, []);

  // ==================== HANDLERS ====================

  const loadRecentSessions = async () => {
    try {
      setIsLoadingSessions(true);
      const sessions = await coachingAPI.getActiveSessions();
      setRecentSessions(sessions.slice(0, 3)); // Afficher les 3 plus récentes
    } catch (error) {
      console.error('Failed to load recent sessions:', error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleCoachSelect = (coachId: string) => {
    setSelectedCoach(coachId);
    console.log('Selected coach:', coachId);
  };

  const handleStartChat = (coachId: string) => {
    console.log('🚀 Starting chat with:', coachId);
    router.push({
      pathname: '/(auth)/(coaching)/Chat',
      params: { coachId },
    });
  };

  const handleOpenSession = (session: CoachingSession) => {
    console.log('📂 Opening session:', session.id);
    router.push({
      pathname: '/(auth)/(coaching)/Chat',
      params: {
        coachId: session.topic || 'sleep',
        sessionId: session.id.toString(),
      },
    });
  };

  const handleRecommendation = (recommendationId: string, coachId: string) => {
    console.log('💡 Opening recommendation:', recommendationId);
    router.push({
      pathname: '/(auth)/(coaching)/Chat',
      params: { coachId },
    });
  };

  const handleQuickTopic = (topicId: string, coachId: string) => {
    console.log('⚡ Quick topic selected:', topicId);
    router.push({
      pathname: '/(auth)/(coaching)/Chat',
      params: { coachId },
    });
  };

  // ==================== RENDER METHODS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <View style={styles.headerTitleRow}>
          <MaterialCommunityIcons name="robot-outline" size={28} color={COLORS.accentPurple} />
          <Text style={styles.headerTitle}>AI Coaching Hub</Text>
        </View>
        <Text style={styles.headerSubtitle}>Your personalized wellness guides</Text>
      </View>
      <Pressable style={styles.settingsButton} onPress={() => console.log('Settings')}>
        <Ionicons name="settings-outline" size={24} color={COLORS.textSecondary} />
      </Pressable>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={COLORS.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Ask anything about your wellness..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
          </Pressable>
        )}
      </View>
    </View>
  );

  const renderCoaches = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your AI Coaches</Text>
        <View style={styles.betaBadge}>
          <Text style={styles.betaBadgeText}>BETA</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.coachesScroll}
      >
        {AI_COACHES.map((coach) => (
          <Pressable
            key={coach.id}
            style={styles.coachCard}
            onPress={() => handleCoachSelect(coach.id)}
          >
            <LinearGradient
              colors={coach.gradient}
              style={styles.coachCardGradient}
            >
              {/* Coach Icon */}
              <View style={styles.coachIconContainer}>
                <View style={styles.coachIconBg}>
                  <Ionicons name={coach.icon as any} size={32} color={COLORS.white} />
                </View>
              </View>

              {/* Coach Info */}
              <View style={styles.coachInfo}>
                <Text style={styles.coachName}>{coach.name}</Text>
                <Text style={styles.coachDescription}>{coach.description}</Text>
              </View>

              {/* Specialization */}
              <View style={styles.coachMeta}>
                <View style={styles.coachMetaItem}>
                  <Ionicons name="star" size={12} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.coachMetaText}>{coach.specialization}</Text>
                </View>
                <View style={styles.coachMetaItem}>
                  <Ionicons name="time" size={12} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.coachMetaText}>{coach.availability}</Text>
                </View>
              </View>

              {/* Start Chat Button */}
              <Pressable
                style={styles.chatButton}
                onPress={() => handleStartChat(coach.id)}
              >
                <Ionicons name="chatbubbles" size={16} color={coach.color} />
                <Text style={[styles.chatButtonText, { color: coach.color }]}>
                  Start Chat
                </Text>
              </Pressable>
            </LinearGradient>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const renderQuickTopics = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Topics</Text>
      <View style={styles.topicsGrid}>
        {QUICK_TOPICS.map((topic) => (
          <Pressable
            key={topic.id}
            style={styles.topicChip}
            onPress={() => handleQuickTopic(topic.id, topic.coachId)}
          >
            <Ionicons name={topic.icon as any} size={16} color={COLORS.secondary} />
            <Text style={styles.topicChipText}>{topic.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderTodayRecommendations = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's Recommendations</Text>
        <Pressable>
          <Text style={styles.seeAllText}>See All</Text>
        </Pressable>
      </View>

      <View style={styles.recommendationsContainer}>
        {TODAY_RECOMMENDATIONS.map((rec) => (
          <Pressable
            key={rec.id}
            style={styles.recommendationCard}
            onPress={() => handleRecommendation(rec.id, rec.coachId)}
          >
            <View style={styles.recommendationLeft}>
              <View style={[styles.recommendationIcon, { backgroundColor: `${rec.color}20` }]}>
                <Ionicons name={rec.icon as any} size={24} color={rec.color} />
              </View>
              <View style={styles.recommendationContent}>
                <Text style={styles.recommendationTitle}>{rec.title}</Text>
                <Text style={styles.recommendationDescription}>{rec.description}</Text>
                <View style={styles.recommendationMeta}>
                  <Ionicons name="time-outline" size={14} color={COLORS.textLight} />
                  <Text style={styles.recommendationDuration}>{rec.duration}</Text>
                </View>
              </View>
            </View>
            <View style={styles.recommendationRight}>
              {rec.completed ? (
                <View style={styles.completedBadge}>
                  <Ionicons name="checkmark-circle" size={24} color={COLORS.accent} />
                </View>
              ) : (
                <Ionicons name="chevron-forward" size={24} color={COLORS.textLight} />
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderRecentConversations = () => {
    if (isLoadingSessions) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Conversations</Text>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={COLORS.secondary} />
            <Text style={styles.loadingText}>Loading sessions...</Text>
          </View>
        </View>
      );
    }

    if (recentSessions.length === 0) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Conversations</Text>
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyStateText}>No conversations yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Start chatting with a coach to see your history here
            </Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Conversations</Text>
          <Pressable onPress={() => console.log('View all sessions')}>
            <Text style={styles.seeAllText}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.conversationsContainer}>
          {recentSessions.map((session) => {
            const coach = AI_COACHES.find((c) => c.id === session.topic);
            const lastMessage = session.messages?.[session.messages.length - 1];
            
            return (
              <Pressable
                key={session.id}
                style={styles.conversationCard}
                onPress={() => handleOpenSession(session)}
              >
                <View
                  style={[
                    styles.conversationIcon,
                    { backgroundColor: `${coach?.color || COLORS.secondary}20` },
                  ]}
                >
                  <Ionicons
                    name={coach?.icon as any || 'chatbubble'}
                    size={24}
                    color={coach?.color || COLORS.secondary}
                  />
                </View>
                <View style={styles.conversationContent}>
                  <View style={styles.conversationHeader}>
                    <Text style={styles.conversationCoach}>
                      {coach?.name || session.title}
                    </Text>
                    <Text style={styles.conversationTime}>
                      {formatTime(session.updated_at)}
                    </Text>
                  </View>
                  <Text style={styles.conversationMessage} numberOfLines={2}>
                    {lastMessage?.message || 'Start your conversation...'}
                  </Text>
                </View>
                {session.status === 'active' && (
                  <View style={styles.activeBadge}>
                    <View style={styles.activeDot} />
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  const renderInsightsCard = () => (
    <View style={styles.section}>
      <View style={styles.insightsCard}>
        <LinearGradient
          colors={['rgba(107, 207, 155, 0.1)', 'rgba(79, 179, 180, 0.05)']}
          style={styles.insightsCardGradient}
        >
          <View style={styles.insightsHeader}>
            <View style={styles.insightsIconContainer}>
              <MaterialCommunityIcons name="brain" size={32} color={COLORS.accentPurple} />
            </View>
            <View style={styles.insightsHeaderText}>
              <Text style={styles.insightsTitle}>AI-Powered Insights</Text>
              <Text style={styles.insightsSubtitle}>Based on your wellness data</Text>
            </View>
          </View>

          <View style={styles.insightsList}>
            <View style={styles.insightItem}>
              <View style={styles.insightDot} />
              <Text style={styles.insightText}>
                Your coaching sessions help improve{' '}
                <Text style={styles.insightHighlight}>emotional awareness</Text>
              </Text>
            </View>
            <View style={styles.insightItem}>
              <View style={styles.insightDot} />
              <Text style={styles.insightText}>
                Best time for coaching is{' '}
                <Text style={styles.insightHighlight}>evening hours</Text> based on your routine
              </Text>
            </View>
            <View style={styles.insightItem}>
              <View style={styles.insightDot} />
              <Text style={styles.insightText}>
                Regular sessions show{' '}
                <Text style={styles.insightHighlight}>positive progress</Text> in wellness goals
              </Text>
            </View>
          </View>

          <Pressable style={styles.insightsButton}>
            <Text style={styles.insightsButtonText}>View Full Report</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.secondary} />
          </Pressable>
        </LinearGradient>
      </View>
    </View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.container}>
        {renderHeader()}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderSearchBar()}
          {renderCoaches()}
          {renderQuickTopics()}
          {renderTodayRecommendations()}
          {renderInsightsCard()}
          {renderRecentConversations()}

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// ==================== HELPER FUNCTIONS ====================

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMins = Math.floor(diffInMs / 60000);

  if (diffInMins < 1) return 'Just now';
  if (diffInMins < 60) return `${diffInMins}m ago`;

  const diffInHours = Math.floor(diffInMins / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;

  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // ========== HEADER ==========
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
  },
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  // ========== SEARCH BAR ==========
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
  },

  // ========== SECTIONS ==========
  section: {
    marginBottom: 28,
    paddingHorizontal: 20,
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
  seeAllText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  betaBadge: {
    backgroundColor: 'rgba(184, 164, 245, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  betaBadgeText: {
    fontSize: FONTS.textTiny,
    fontWeight: FONTS.weightBold,
    color: COLORS.accentPurple,
    letterSpacing: 0.5,
  },

  // ========== COACHES ==========
  coachesScroll: {
    paddingRight: 20,
    gap: 16,
  },
  coachCard: {
    width: 280,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  coachCardGradient: {
    padding: 20,
  },
  coachIconContainer: {
    marginBottom: 16,
  },
  coachIconBg: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachInfo: {
    marginBottom: 16,
  },
  coachName: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightBold,
    color: COLORS.white,
    marginBottom: 6,
  },
  coachDescription: {
    fontSize: FONTS.textMedium,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  coachMeta: {
    gap: 8,
    marginBottom: 16,
  },
  coachMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coachMetaText: {
    fontSize: FONTS.textSmall,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: FONTS.weightMedium,
  },
  chatButton: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chatButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // ========== QUICK TOPICS ==========
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  topicChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  topicChipText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textPrimary,
  },

  // ========== RECOMMENDATIONS ==========
  recommendationsContainer: {
    gap: 12,
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  recommendationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recommendationIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },

  recommendationDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 6,
  },

  recommendationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  recommendationDuration: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    fontWeight: FONTS.weightMedium,
  },
  recommendationRight: {
    marginLeft: 12,
  },
  completedBadge: {
    width: 24,
    height: 24,
  },

  // ========== INSIGHTS CARD ==========
  insightsCard: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  insightsCardGradient: {
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 24,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  insightsIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(184, 164, 245, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  insightsHeaderText: {
    flex: 1,
  },
  insightsTitle: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  insightsSubtitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },
  insightsList: {
    gap: 14,
    marginBottom: 20,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginTop: 6,
  },
  insightText: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  insightHighlight: {
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.accent,
  },
  insightsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 12,
    gap: 8,
  },
  insightsButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.secondary,
  },

  // ========== CONVERSATIONS ==========
  conversationsContainer: {
    gap: 12,
  },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  conversationIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  conversationCoach: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  conversationTime: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
  },
  conversationMessage: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  activeBadge: {
    position: 'absolute',
    top: 18,
    right: 18,
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },

  // ========== LOADING & EMPTY STATES ==========
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: FONTS.textMedium,
    color: COLORS.textLight,
    textAlign: 'center',
    maxWidth: '80%',
  },

  // ========== BOTTOM SPACING ==========
  bottomSpacing: {
    height: 40,
  },
});
