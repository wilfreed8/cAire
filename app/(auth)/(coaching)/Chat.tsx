import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect, useRef } from 'react';
import {
  Alert,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { coachingAPI } from '@/src/api/coaching';
import { openRouterService } from '@/src/services/openrouter';
import { getCoachConfig } from '@/src/config/openrouter';
import { CoachingSession, CoachingMessage } from '@/src/types/api';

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
  userBubble: '#4fb3b4',
  aiBubble: '#f5f6fa',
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

// ==================== COACH CONFIGS ====================

const COACH_CONFIGS: Record<string, { name: string; icon: string; color: string; gradient: string[] }> = {
  sleep: {
    name: 'Sleep Coach',
    icon: 'moon',
    color: '#b8a4f5',
    gradient: ['#b8a4f5', '#9d88e0'],
  },
  stress: {
    name: 'Stress Coach',
    icon: 'leaf',
    color: '#6bcf9b',
    gradient: ['#6bcf9b', '#5ab889'],
  },
  mood: {
    name: 'Mood Coach',
    icon: 'happy',
    color: '#4fb3b4',
    gradient: ['#4fb3b4', '#3fa0a1'],
  },
  activity: {
    name: 'Fitness Coach',
    icon: 'fitness',
    color: '#6bcf9b',
    gradient: ['#6bcf9b', '#5ab889'],
  },
};

// ==================== MAIN COMPONENT ====================

export default function ChatScreen() {
  const params = useLocalSearchParams();
  const coachId = (params.coachId as string) || 'sleep';
  
  const scrollViewRef = useRef<ScrollView>(null);

  // ==================== STATE ====================
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const [session, setSession] = useState<CoachingSession | null>(null);
  const [messages, setMessages] = useState<CoachingMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const coachConfig = COACH_CONFIGS[coachId] || COACH_CONFIGS.sleep;

  // ==================== EFFECTS ====================

  useEffect(() => {
    initializeChat();
  }, [coachId]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // ==================== INITIALIZATION ====================

  const initializeChat = async () => {
    setIsLoading(true);

    try {
      console.log('🔐 Checking authentication...');
      const token = await SecureStore.getItemAsync('authToken');

      if (!token) {
        Alert.alert('Authentication Required', 'Please login to continue.', [
          { text: 'Go to Login', onPress: () => router.replace('/(auth)/Auth') },
        ]);
        return;
      }

      // Try to load existing active session or create new one
      await loadOrCreateSession();

    } catch (error: any) {
      console.error('❌ Chat initialization error:', error);
      Alert.alert('Error', 'Failed to start chat session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadOrCreateSession = async () => {
    try {
      // Check for active sessions
      const activeSessions = await coachingAPI.getActiveSessions();
      const existingSession = activeSessions.find(
        (s) => s.topic === coachId && s.status === 'active'
      );

      if (existingSession) {
        console.log('✅ Found existing session:', existingSession.id);
        setSession(existingSession);
        
        // Load messages from session
        if (existingSession.messages && existingSession.messages.length > 0) {
          setMessages(existingSession.messages);
        } else {
          // Send welcome message
          await sendWelcomeMessage(existingSession);
        }
      } else {
        // Create new session
        console.log('📝 Creating new session...');
        const response = await coachingAPI.createSession({
          topic: coachId,
          title: `${coachConfig.name} Session`,
          initial_message: 'Hello, I would like to start a coaching session.',
        });

        setSession(response.session);
        
        // Send welcome message
        await sendWelcomeMessage(response.session);
      }

    } catch (error: any) {
      console.error('❌ Session error:', error);
      throw error;
    }
  };

  const sendWelcomeMessage = async (currentSession: CoachingSession) => {
    try {
      const welcomePrompt = `Greet the user warmly and briefly introduce yourself as their ${coachConfig.name}. 
      Ask them how they're doing and what they'd like to work on today. Keep it brief and friendly (2-3 sentences).`;

      const aiResponse = await openRouterService.chat(
        [{ role: 'user', content: welcomePrompt }],
        coachId
      );

      const welcomeMessage: CoachingMessage = {
        id: Date.now(),
        coaching_session_id: currentSession.id,
        sender: 'ai',
        message: aiResponse,
        suggested_actions: [],
        resources: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setMessages([welcomeMessage]);

      // Generate initial suggestions
      generateSuggestions(aiResponse);

    } catch (error) {
      console.error('❌ Welcome message error:', error);
      // Fallback welcome message
      const fallbackMessage: CoachingMessage = {
        id: Date.now(),
        coaching_session_id: currentSession.id,
        sender: 'ai',
        message: `Hello! I'm your ${coachConfig.name}. I'm here to support you on your wellness journey. How are you feeling today? What would you like to work on?`,
        suggested_actions: [],
        resources: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setMessages([fallbackMessage]);
    }
  };

  // ==================== MESSAGE HANDLING ====================

  const handleSendMessage = async () => {
    if (!inputText.trim() || !session || isSending) return;

    const userMessageText = inputText.trim();
    setInputText('');
    setIsSending(true);
    setIsTyping(true);
    setSuggestions([]);

    // Add user message immediately
    const newUserMessage: CoachingMessage = {
      id: Date.now(),
      coaching_session_id: session.id,
      sender: 'user',
      message: userMessageText,
      suggested_actions: [],
      resources: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newUserMessage]);

    try {
      console.log('💬 Sending message to AI...');

      // Build conversation history
      const conversationHistory = openRouterService.buildConversationHistory(
        [...messages, newUserMessage].map((m) => ({
          sender: m.sender,
          message: m.message,
        }))
      );

      // Get AI response
      const aiResponse = await openRouterService.chat(conversationHistory, coachId);

      console.log('✅ AI response received');

      // Save messages to backend
      try {
        await coachingAPI.sendMessage(session.id, userMessageText);
      } catch (backendError) {
        console.warn('⚠️ Backend save failed, continuing with local state:', backendError);
      }

      // Add AI message
      const aiMessage: CoachingMessage = {
        id: Date.now() + 1,
        coaching_session_id: session.id,
        sender: 'ai',
        message: aiResponse,
        suggested_actions: [],
        resources: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Generate suggestions for next message
      generateSuggestions(aiResponse);

    } catch (error: any) {
      console.error('❌ Send message error:', error);
      
      // Show error message
      const errorMessage: CoachingMessage = {
        id: Date.now() + 1,
        coaching_session_id: session.id,
        sender: 'ai',
        message: "I apologize, but I'm having trouble responding right now. Please try again in a moment. If the issue persists, please check your connection or try restarting the session.",
        suggested_actions: [],
        resources: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, errorMessage]);

      Alert.alert('Error', error.message || 'Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
      setIsTyping(false);
    }
  };

  const generateSuggestions = async (lastMessage: string) => {
    try {
      const suggestions = await openRouterService.generateSuggestion(lastMessage, coachId);
      setSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setInputText(suggestion);
    setSuggestions([]);
  };

  const handleEndSession = async () => {
    if (!session) return;

    Alert.alert(
      'End Session',
      'Are you sure you want to end this coaching session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Session',
          style: 'destructive',
          onPress: async () => {
            try {
              await coachingAPI.completeSession(session.id);
              router.back();
            } catch (error) {
              console.error('Failed to end session:', error);
              router.back();
            }
          },
        },
      ]
    );
  };

  // ==================== RENDER METHODS ====================

  const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="chevron-back" size={24} color={COLORS.white} />
      </Pressable>

      <LinearGradient colors={coachConfig.gradient} style={styles.headerGradient}>
        <View style={styles.headerContent}>
          <View style={styles.coachIconSmall}>
            <Ionicons name={coachConfig.icon as any} size={24} color={COLORS.white} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{coachConfig.name}</Text>
            <Text style={styles.headerSubtitle}>
              {isTyping ? 'Typing...' : 'Online • AI-Powered'}
            </Text>
          </View>
        </View>

        <Pressable onPress={handleEndSession} style={styles.endButton}>
          <Ionicons name="close-circle-outline" size={24} color={COLORS.white} />
        </Pressable>
      </LinearGradient>
    </View>
  );

  const renderMessage = (message: CoachingMessage, index: number) => {
    const isUser = message.sender === 'user';

    return (
      <View
        key={message.id || index}
        style={[styles.messageContainer, isUser ? styles.userMessageContainer : styles.aiMessageContainer]}
      >
        {!isUser && (
          <View style={[styles.avatarSmall, { backgroundColor: `${coachConfig.color}20` }]}>
            <Ionicons name={coachConfig.icon as any} size={16} color={coachConfig.color} />
          </View>
        )}

        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
          <Text style={[styles.messageText, isUser ? styles.userMessageText : styles.aiMessageText]}>
            {message.message}
          </Text>
          <Text style={[styles.messageTime, isUser ? styles.userMessageTime : styles.aiMessageTime]}>
            {formatTime(message.created_at)}
          </Text>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => (
    <View style={[styles.messageContainer, styles.aiMessageContainer]}>
      <View style={[styles.avatarSmall, { backgroundColor: `${coachConfig.color}20` }]}>
        <Ionicons name={coachConfig.icon as any} size={16} color={coachConfig.color} />
      </View>

      <View style={[styles.messageBubble, styles.aiBubble]}>
        <View style={styles.typingIndicator}>
          <View style={[styles.typingDot, { animationDelay: '0ms' }]} />
          <View style={[styles.typingDot, { animationDelay: '200ms' }]} />
          <View style={[styles.typingDot, { animationDelay: '400ms' }]} />
        </View>
      </View>
    </View>
  );

  const renderSuggestions = () => {
    if (suggestions.length === 0) return null;

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={styles.suggestionsTitle}>Suggested topics:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsScroll}>
          {suggestions.map((suggestion, index) => (
            <Pressable
              key={index}
              style={styles.suggestionChip}
              onPress={() => handleSuggestionPress(suggestion)}
            >
              <Text style={styles.suggestionText} numberOfLines={2}>
                {suggestion}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderInputBar = () => (
    <View style={styles.inputContainer}>
      {renderSuggestions()}

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor={COLORS.textLight}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={1000}
          editable={!isSending}
        />

        <Pressable
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isSending}
        >
          {isSending ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Ionicons name="send" size={20} color={COLORS.white} />
          )}
        </Pressable>
      </View>
    </View>
  );

  // ==================== LOADING STATE ====================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={coachConfig.color} />
          <Text style={styles.loadingText}>Starting your coaching session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ==================== MAIN RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      {renderHeader()}

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Welcome Card */}
          <View style={styles.welcomeCard}>
            <View style={[styles.welcomeIcon, { backgroundColor: `${coachConfig.color}20` }]}>
              <Ionicons name={coachConfig.icon as any} size={32} color={coachConfig.color} />
            </View>
            <Text style={styles.welcomeTitle}>Welcome to {coachConfig.name}</Text>
            <Text style={styles.welcomeText}>
              I'm here to support you on your wellness journey. Share what's on your mind, and let's work
              together to help you feel your best.
            </Text>
          </View>

          {/* Messages */}
          {messages.map((message, index) => renderMessage(message, index))}

          {/* Typing Indicator */}
          {isTyping && renderTypingIndicator()}

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {renderInputBar()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardAvoid: {
    flex: 1,
  },

  // Loading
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

  // Header
  header: {
    position: 'relative',
  },
  headerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: Platform.OS === 'ios' ? 50 : 16,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 50,
  },
  coachIconSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {},
  headerTitle: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightBold,
    color: COLORS.white,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: FONTS.textSmall,
    color: 'rgba(255,255,255,0.9)',
  },
  endButton: {
    padding: 4,
  },

  // Welcome Card
  welcomeCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  welcomeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Messages
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingBottom: 20,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: width * 0.75,
    borderRadius: 18,
    padding: 12,
  },
  userBubble: {
    backgroundColor: COLORS.userBubble,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.aiBubble,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  messageText: {
    fontSize: FONTS.textMedium,
    lineHeight: 20,
  },
  userMessageText: {
    color: COLORS.white,
  },
  aiMessageText: {
    color: COLORS.textPrimary,
  },
  messageTime: {
    fontSize: FONTS.textTiny,
    marginTop: 4,
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'right',
  },
  aiMessageTime: {
    color: COLORS.textLight,
  },

  // Typing Indicator
  typingIndicator: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 4,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textLight,
  },

  // Suggestions
  suggestionsContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  suggestionsTitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  suggestionsScroll: {
    gap: 8,
    paddingBottom: 8,
  },
  suggestionChip: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    maxWidth: 200,
  },
  suggestionText: {
    fontSize: FONTS.textSmall,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },

  // Input
  inputContainer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textLight,
    opacity: 0.5,
  },

  bottomSpacing: {
    height: 20,
  },
});
