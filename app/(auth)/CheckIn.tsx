import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

interface CheckInScreenProps {
  onComplete: () => void;
}

const MOODS = [
  { id: 'great', emoji: '😄', label: 'Great', color: COLORS.green },
  { id: 'good', emoji: '🙂', label: 'Good', color: COLORS.teal },
  { id: 'okay', emoji: '😐', label: 'Okay', color: '#FFB800' },
  { id: 'low', emoji: '😔', label: 'Low', color: '#FF9500' },
  { id: 'difficult', emoji: '😢', label: 'Difficult', color: '#FF6B6B' },
];

const FEELINGS = [
  'Anxious', 'Calm', 'Energized', 'Tired',
  'Happy', 'Sad', 'Stressed', 'Peaceful',
  'Motivated', 'Overwhelmed', 'Grateful', 'Frustrated',
];

export default function CheckInScreen({ onComplete }: CheckInScreenProps) {
  const [selectedMood, setSelectedMood] = useState('');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [energyLevel, setEnergyLevel] = useState(5);
  const [stressLevel, setStressLevel] = useState(5);
  const [notes, setNotes] = useState('');

  const toggleFeeling = (feeling: string) => {
    if (selectedFeelings.includes(feeling)) {
      setSelectedFeelings(selectedFeelings.filter((f) => f !== feeling));
    } else {
      setSelectedFeelings([...selectedFeelings, feeling]);
    }
  };

  const handleSubmit = () => {
    // Save check-in data
    alert("        donner sauvegardee !!!! 📊");
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={()=> router.back()}>
          <Ionicons name="close" size={28} color={COLORS.primary} />
        </Pressable>
        <Text style={styles.headerTitle}>Daily Check-In</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mood Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How are you feeling?</Text>
          <View style={styles.moodsContainer}>
            {MOODS.map((mood) => (
              <Pressable
                key={mood.id}
                style={[
                  styles.moodButton,
                  selectedMood === mood.id && [
                    styles.moodButtonSelected,
                    { backgroundColor: mood.color },
                  ],
                ]}
                onPress={() => setSelectedMood(mood.id)}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                <Text
                  style={[
                    styles.moodLabel,
                    selectedMood === mood.id && styles.moodLabelSelected,
                  ]}
                >
                  {mood.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Feelings Tags */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What are you experiencing?</Text>
          <Text style={styles.sectionSubtitle}>Select all that apply</Text>
          <View style={styles.feelingsContainer}>
            {FEELINGS.map((feeling) => (
              <Pressable
                key={feeling}
                style={[
                  styles.feelingTag,
                  selectedFeelings.includes(feeling) && styles.feelingTagSelected,
                ]}
                onPress={() => toggleFeeling(feeling)}
              >
                <Text
                  style={[
                    styles.feelingText,
                    selectedFeelings.includes(feeling) && styles.feelingTextSelected,
                  ]}
                >
                  {feeling}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Energy Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Energy Level</Text>
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderValue}>{energyLevel}/10</Text>
            <View style={styles.sliderTrack}>
              {[...Array(10)].map((_, i) => (
                <Pressable
                  key={i}
                  style={[
                    styles.sliderDot,
                    i < energyLevel && styles.sliderDotActive,
                  ]}
                  onPress={() => setEnergyLevel(i + 1)}
                />
              ))}
            </View>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>Low</Text>
              <Text style={styles.sliderLabel}>High</Text>
            </View>
          </View>
        </View>

        {/* Stress Level */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stress Level</Text>
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderValue}>{stressLevel}/10</Text>
            <View style={styles.sliderTrack}>
              {[...Array(10)].map((_, i) => (
                <Pressable
                  key={i}
                  style={[
                    styles.sliderDot,
                    i < stressLevel && styles.sliderDotActiveStress,
                  ]}
                  onPress={() => setStressLevel(i + 1)}
                />
              ))}
            </View>
            <View style={styles.sliderLabels}>
              <Text style={styles.sliderLabel}>Calm</Text>
              <Text style={styles.sliderLabel}>Very stressed</Text>
            </View>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Notes</Text>
          <Text style={styles.sectionSubtitle}>
            Anything else on your mind? (Optional)
          </Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Write your thoughts here..."
            placeholderTextColor={COLORS.text.light}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[
            styles.submitButton,
            !selectedMood && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!selectedMood}
        >
          <Text style={styles.submitButtonText}>Complete Check-In</Text>
          <Ionicons name="checkmark" size={20} color={COLORS.white} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9ff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    paddingBottom: 100,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.small,
    color: COLORS.text.secondary,
    marginBottom: SPACING.md,
  },
  moodsContainer: {
    gap: SPACING.md,
  },
  moodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodButtonSelected: {
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  moodLabel: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.primary,
  },
  moodLabelSelected: {
    color: COLORS.white,
  },
  feelingsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  feelingTag: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  feelingTagSelected: {
    backgroundColor: COLORS.teal,
    borderColor: COLORS.teal,
  },
  feelingText: {
    ...TYPOGRAPHY.small,
    color: COLORS.primary,
  },
  feelingTextSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  sliderContainer: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
  },
  sliderValue: {
    ...TYPOGRAPHY.h2,
    color: COLORS.teal,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  sliderTrack: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  sliderDot: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  sliderDotActive: {
    backgroundColor: COLORS.teal,
  },
  sliderDotActiveStress: {
    backgroundColor: '#FF9500',
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    ...TYPOGRAPHY.tiny,
    color: COLORS.text.secondary,
  },
  notesInput: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...TYPOGRAPHY.body,
    color: COLORS.primary,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  submitButton: {
    backgroundColor: COLORS.teal,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.white,
  },
});
