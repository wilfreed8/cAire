import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  cardBorder: 'rgba(79, 179, 180, 0.15)',
  messageBot: '#FFFFFF',
  messageUser: '#6bcf9b',
};

const FONTS = {
  titleMedium: 18,
  textLarge: 16,
  textMedium: 14,
  textSmall: 12,
  textTiny: 10,
  weightBold: '700' as const,
  weightSemiBold: '600' as const,
  weightMedium: '500' as const,
  weightRegular: '400' as const,
};

// ==================== TYPES ====================

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
  type?: 'text' | 'suggestion' | 'recommendation';
}

interface QuickReply {
  id: string;
  text: string;
  icon?: string;
}

// ==================== DUMMY DATA ====================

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

const COACH_INFO = {
  name: 'Sleep Coach',
  status: 'Online',
  icon: 'moon',
  color: '#b8a4f5',
  gradient: ['#b8a4f5', '#9d88e0'],
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    text: "Hi! I'm your Sleep Coach. I'm here to help you improve your sleep quality and develop better sleep habits. How can I assist you today?",
    sender: 'bot',
    timestamp: '10:30 AM',
    type: 'text',
  },
];

const QUICK_REPLIES: QuickReply[] = [
  { id: '1', text: 'Sleep better', icon: 'moon' },
  { id: '2', text: 'Reduce stress', icon: 'leaf' },
  { id: '3', text: 'Morning routine', icon: 'sunny' },
  { id: '4', text: 'Meditation tips', icon: 'flower' },
];

const SUGGESTIONS = [
  { id: '1', text: 'How can I fall asleep faster?' },
  { id: '2', text: 'What s a good bedtime routine?' },
  { id: '3', text: 'Tips for better sleep quality' },
];

// ==================== TYPING INDICATOR COMPONENT ====================

function TypingIndicator() {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.stagger(200, [
        Animated.sequence([
          Animated.timing(dot1, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot1, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(dot2, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot2, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(dot3, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(dot3, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    animation.start();

    return () => animation.stop();
  }, []);

  const dotStyle = (anim: Animated.Value) => ({
    opacity: anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.2],
        }),
      },
    ],
  });

  return (
    <View style={styles.typingContainer}>
      <View style={styles.typingBubble}>
        <Animated.View style={[styles.typingDot, dotStyle(dot1)]} />
        <Animated.View style={[styles.typingDot, dotStyle(dot2)]} />
        <Animated.View style={[styles.typingDot, dotStyle(dot3)]} />
      </View>
    </View>
  );
}



// ==================== MAIN COMPONENT ====================

export default function AIChatScreen() {
    const onBack = () => {
        router.back();
        };
  const insets = useSafeAreaInsets();
  const { coachId, recommendationId, topicId } = useLocalSearchParams();
  const currentCoach = coachId ? AI_COACHES.find(c => c.id === coachId) : null;
  const coachInfo = currentCoach || COACH_INFO;
  const scrollViewRef = useRef<ScrollView>(null);

  // ==================== STATE ====================
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Set initial message based on params
  useEffect(() => {
    if (coachId) {
      const coach = AI_COACHES.find(c => c.id === coachId);
      if (coach) {
        setMessages([{
          id: '1',
          text: `Hi! I'm your ${coach.name}. ${coach.description}. How can I assist you today?`,
          sender: 'bot',
          timestamp: '10:30 AM',
          type: 'text',
        }]);
      }
    } else if (recommendationId) {
      const recMessages = {
        '1': "Let's start your morning meditation. Find a quiet place, sit comfortably, and focus on your breath. Ready to begin?",
        '2': "Time for breathing exercises! Let's practice deep breathing to reduce stress. Inhale for 4 counts, hold for 4, exhale for 4.",
        '3': "Evening wind down: Let's prepare for restful sleep. What usually helps you relax before bed?",
      };
      const message = recMessages[recommendationId as keyof typeof recMessages] || "Let's work on this recommendation together!";
      setMessages([{
        id: '1',
        text: message,
        sender: 'bot',
        timestamp: '10:30 AM',
        type: 'text',
      }]);
    } else if (topicId) {
      const topicMessages = {
        '1': "Sleep better is a great topic! What aspects of sleep would you like to improve?",
        '2': "Reducing anxiety is important. What triggers your anxiety most often?",
        '3': "Boosting energy is key. What drains your energy during the day?",
        '4': "Improving focus helps with productivity. What distracts you most?",
        '5': "Managing stress is essential. What stress management techniques have you tried?",
        '6': "Building habits takes time. What habit would you like to develop?",
      };
      const message = topicMessages[topicId as keyof typeof topicMessages] || "Let's discuss this topic!";
      setMessages([{
        id: '1',
        text: message,
        sender: 'bot',
        timestamp: '10:30 AM',
        type: 'text',
      }]);
    }
  }, [coachId, recommendationId, topicId]);

  // ==================== HANDLERS ====================
  const handleSendMessage = () => {
    if (inputText.trim().length === 0) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      type: 'text',
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');

    // Simulate bot response
    setIsTyping(true);
    setTimeout(() => {
      let botText = "That's a great question! ";
      if (coachId === 'sleep') {
        botText += "Based on your sleep data, I recommend trying the 4-7-8 breathing technique before bed. Would you like me to guide you through it?";
      } else if (coachId === 'stress') {
        botText += "For stress management, progressive muscle relaxation can be very effective. Shall we try a quick session?";
      } else if (coachId === 'mood') {
        botText += "To boost your mood, try practicing gratitude. What are three things you're grateful for today?";
      } else if (coachId === 'activity') {
        botText += "Staying active is key! Let's plan a 10-minute walk. When works best for you?";
      } else {
        botText += "Based on your wellness data, I have some personalized recommendations for you.";
      }
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        type: 'text',
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 2000);

    // Scroll to bottom
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleQuickReply = (reply: QuickReply) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text: reply.text,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      }),
      type: 'text',
    };

    setMessages((prev) => [...prev, newMessage]);

    // Simulate bot response
    setIsTyping(true);
    setTimeout(() => {
      let botText = `Let me help you with ${reply.text.toLowerCase()}. `;
      if (coachId === 'sleep') {
        botText += "I've analyzed your recent sleep patterns and have some personalized tips for better rest.";
      } else if (coachId === 'stress') {
        botText += "Stress reduction is important. Let's work on some techniques that suit your lifestyle.";
      } else if (coachId === 'mood') {
        botText += "Mood enhancement comes from consistent small practices. What has helped you feel better recently?";
      } else if (coachId === 'activity') {
        botText += "Physical activity boosts both body and mind. What type of movement do you enjoy most?";
      } else {
        botText += "I've analyzed your recent wellness data and have some personalized recommendations for you.";
      }
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: botText,
        sender: 'bot',
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        }),
        type: 'text',
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 2000);

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSuggestion = (suggestion: string) => {
    setInputText(suggestion);
  };

  // ==================== RENDER METHODS ====================

  const renderHeader = () => (
    <View
      style={[
        styles.header,
        {
          paddingTop: Platform.OS === 'android' ? 0 : insets.top,
        },
      ]}
    >
      <LinearGradient colors={coachInfo.gradient} style={styles.headerGradient}>
        <View style={styles.headerContent}>
          <Pressable
            style={styles.backButton}
            onPress={onBack}
            android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true, radius: 20 }}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </Pressable>

          <View style={styles.coachInfoContainer}>
            <View style={styles.coachIconSmall}>
              <Ionicons name={coachInfo.icon as any} size={20} color={COLORS.white} />
            </View>
            <View style={styles.coachDetails}>
              <Text style={styles.coachName}>{coachInfo.name}</Text>
              <View style={styles.statusContainer}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>{coachInfo.status}</Text>
              </View>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerActionButton}
              android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true, radius: 20 }}
            >
            </Pressable>
            <Pressable
              style={styles.headerActionButton}
              android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true, radius: 20 }}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={COLORS.white} />
            </Pressable>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  const renderMessage = (message: Message) => {
    const isUser = message.sender === 'user';

    return (
      <View
        key={message.id}
        style={[styles.messageContainer, isUser ? styles.messageUserContainer : styles.messageBotContainer]}
      >
        {!isUser && (
          <View style={[styles.messageBotIcon, { backgroundColor: `${coachInfo.color}20` }]}>
            <Ionicons name={coachInfo.icon as any} size={16} color={coachInfo.color} />
          </View>
        )}

        <View style={styles.messageContent}>
          <View
            style={[
              styles.messageBubble,
              isUser ? styles.messageBubbleUser : styles.messageBubbleBot,
            ]}
          >
            <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextBot]}>
              {message.text}
            </Text>
          </View>
          <Text style={[styles.messageTime, isUser ? styles.messageTimeUser : styles.messageTimeBot]}>
            {message.timestamp}
          </Text>
        </View>
      </View>
    );
  };

  const renderQuickReplies = () => (
    <View style={styles.quickRepliesContainer}>
      <Text style={styles.quickRepliesTitle}>Quick replies</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRepliesScroll}>
        {QUICK_REPLIES.map((reply) => (
          <Pressable
            key={reply.id}
            style={styles.quickReplyChip}
            onPress={() => handleQuickReply(reply)}
            android_ripple={{ color: COLORS.cardBorder }}
          >
            {reply.icon && <Ionicons name={reply.icon as any} size={16} color={COLORS.secondary} />}
            <Text style={styles.quickReplyText}>{reply.text}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const renderSuggestions = () => (
    <View style={styles.suggestionsContainer}>
      <Text style={styles.suggestionsTitle}>Suggested questions</Text>
      {SUGGESTIONS.map((suggestion) => (
        <Pressable
          key={suggestion.id}
          style={styles.suggestionCard}
          onPress={() => handleSuggestion(suggestion.text)}
          android_ripple={{ color: COLORS.cardBorder }}
        >
          <Ionicons name="bulb-outline" size={18} color={COLORS.accentPurple} />
          <Text style={styles.suggestionText}>{suggestion.text}</Text>
          <Ionicons name="arrow-forward" size={16} color={COLORS.textLight} />
        </Pressable>
      ))}
    </View>
  );

  const renderInputBar = () => (
    <View
      style={[
        styles.inputContainer,
        {
          paddingBottom: Platform.OS === 'android' ? Math.max(insets.bottom, 8) : insets.bottom || 8,
        },
      ]}
    >
      <View style={styles.inputWrapper}>
        <Pressable
          style={styles.attachButton}
          android_ripple={{ color: COLORS.cardBorder, borderless: true, radius: 20 }}
        >
          <Ionicons name="add-circle-outline" size={24} color={COLORS.textSecondary} />
        </Pressable>

        <TextInput
          style={styles.textInput}
          placeholder="Type your message..."
          placeholderTextColor={COLORS.textLight}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />

        <Pressable
          style={[styles.sendButton, inputText.trim().length === 0 && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={inputText.trim().length === 0}
          android_ripple={{ color: 'rgba(255,255,255,0.3)' }}
        >
          <LinearGradient
            colors={inputText.trim().length > 0 ? [COLORS.accent, COLORS.secondary] : ['#e0e0e0', '#d0d0d0']}
            style={styles.sendButtonGradient}
          >
            <Ionicons
              name="send"
              size={20}
              color={inputText.trim().length > 0 ? COLORS.white : COLORS.textLight}
            />
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <View style={styles.container}>
      {renderHeader()}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {/* Welcome Message with Quick Replies */}
          {messages.length === 1 && renderQuickReplies()}

          {/* Messages */}
          {messages.map((message) => renderMessage(message))}

          {/* Typing Indicator */}
          {isTyping && <TypingIndicator />}

          {/* Suggestions */}
          {messages.length <= 2 && !isTyping && renderSuggestions()}
        </ScrollView>

        {renderInputBar()}
      </KeyboardAvoidingView>
    </View>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // ========== HEADER ==========
  header: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerGradient: {
    padding:12
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  coachInfoContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  coachIconSmall: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  coachDetails: {
    flex: 1,
  },
  coachName: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
  },
  statusText: {
    fontSize: FONTS.textSmall,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: FONTS.weightMedium,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ========== KEYBOARD ==========
  keyboardView: {
    flex: 1,
  },

  // ========== MESSAGES ==========
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  messageUserContainer: {
    justifyContent: 'flex-end',
  },
  messageBotContainer: {
    justifyContent: 'flex-start',
  },
  messageBotIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  messageContent: {
    maxWidth: '75%',
  },
  messageBubble: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  messageBubbleUser: {
    backgroundColor: COLORS.messageUser,
    borderBottomRightRadius: 4,
  },
  messageBubbleBot: {
    backgroundColor: COLORS.messageBot,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  messageText: {
    fontSize: FONTS.textMedium,
    lineHeight: 20,
  },
  messageTextUser: {
    color: COLORS.white,
  },
  messageTextBot: {
    color: COLORS.textPrimary,
  },
  messageTime: {
    fontSize: FONTS.textTiny,
    marginTop: 6,
    fontWeight: FONTS.weightMedium,
  },
  messageTimeUser: {
    color: COLORS.textLight,
    textAlign: 'right',
  },
  messageTimeBot: {
    color: COLORS.textLight,
    textAlign: 'left',
  },

  // ========== TYPING INDICATOR ==========
  typingContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  typingBubble: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    marginLeft: 40,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textLight,
  },

  // ========== QUICK REPLIES ==========
  quickRepliesContainer: {
    marginBottom: 20,
  },
  quickRepliesTitle: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  quickRepliesScroll: {
    gap: 8,
  },
  quickReplyChip: {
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
  quickReplyText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textPrimary,
  },

  // ========== SUGGESTIONS ==========
  suggestionsContainer: {
    marginTop: 12,
    marginBottom: 20,
  },
  suggestionsTitle: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  suggestionText: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    fontWeight: FONTS.weightMedium,
  },

  // ========== INPUT BAR ==========
  inputContainer: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingHorizontal: 16,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  textInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 4,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});