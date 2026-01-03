/**
 * MessageBubble Component
 * Affiche un message dans le chat
 */

import { CoachingMessage } from '@/src/types/api';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MessageBubbleProps {
  message: CoachingMessage;
  coachColor?: string;
}

const COLORS = {
  userBubble: '#1a2c5b',
  aiBubble: '#FFFFFF',
  userText: '#FFFFFF',
  aiText: '#1a2c5b',
  timestamp: '#8a9bb8',
  border: 'rgba(79, 179, 180, 0.15)',
};

export function MessageBubble({ message, coachColor = '#4fb3b4' }: MessageBubbleProps) {
  const isUser = message.sender === 'user';

  return (
    <View style={[styles.container, isUser ? styles.userContainer : styles.aiContainer]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? styles.userBubble
            : [styles.aiBubble, { borderColor: coachColor + '30' }],
        ]}
      >
        <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>
          {message.message}
        </Text>

        {/* Timestamp */}
        <Text style={styles.timestamp}>
          {formatTime(message.created_at)}
        </Text>
      </View>
    </View>
  );
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMins = Math.floor(diffInMs / 60000);

  if (diffInMins < 1) return 'Just now';
  if (diffInMins < 60) return `${diffInMins}m ago`;
  
  const diffInHours = Math.floor(diffInMins / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;

  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
    paddingHorizontal: 16,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  aiContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: COLORS.userBubble,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: COLORS.aiBubble,
    borderWidth: 1,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  userText: {
    color: COLORS.userText,
  },
  aiText: {
    color: COLORS.aiText,
  },
  timestamp: {
    fontSize: 11,
    color: COLORS.timestamp,
    alignSelf: 'flex-end',
  },
});
