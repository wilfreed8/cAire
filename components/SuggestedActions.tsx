/**
 * SuggestedActions Component
 * Affiche des boutons d'actions suggérées
 */

import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SuggestedActionsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
  coachColor?: string;
}

export function SuggestedActions({
  suggestions,
  onSelect,
  coachColor = '#4fb3b4',
}: SuggestedActionsProps) {
  if (!suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="bulb-outline" size={16} color={coachColor} />
        <Text style={[styles.headerText, { color: coachColor }]}>
          Suggested Topics
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {suggestions.map((suggestion, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [
              styles.suggestionButton,
              { borderColor: coachColor + '40' },
              pressed && styles.suggestionButtonPressed,
            ]}
            onPress={() => onSelect(suggestion)}
          >
            <Text style={[styles.suggestionText, { color: coachColor }]}>
              {suggestion}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={coachColor} />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9ff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(79, 179, 180, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  scrollContent: {
    gap: 8,
    paddingRight: 16,
  },
  suggestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  suggestionButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
