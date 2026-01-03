import React, { useState } from 'react';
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
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { CreatePostData, PostType } from '@/src/types/api';
import { communityAPI } from '@/src/api/community';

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
  error: '#FF6B6B',
  warning: '#FFB800',
};

const FONTS = {
  titleLarge: 28,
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

const POST_TYPES: { id: PostType; label: string; icon: string; color: string; description: string }[] = [
  {
    id: 'share',
    label: 'Share',
    icon: 'people',
    color: '#4fb3b4',
    description: 'Share your experiences and insights',
  },
  {
    id: 'question',
    label: 'Question',
    icon: 'help-circle',
    color: '#b8a4f5',
    description: 'Ask the community for advice',
  },
  {
    id: 'achievement',
    label: 'Achievement',
    icon: 'trophy',
    color: '#6bcf9b',
    description: 'Celebrate your wins and milestones',
  },
  {
    id: 'support',
    label: 'Support',
    icon: 'heart',
    color: '#FFB800',
    description: 'Seek or offer support',
  },
];

const SUGGESTED_TAGS = [
  'anxiety',
  'depression',
  'stress',
  'sleep',
  'meditation',
  'wellness',
  'progress',
  'journey',
  'support',
  'motivation',
  'self-care',
  'mental-health',
];

// ==================== MAIN COMPONENT ====================

export default function CreatePostScreen() {
  // ==================== STATE ====================
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form data
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<PostType>('share');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [image, setImage] = useState<any>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Character limits
  const TITLE_MAX_LENGTH = 100;
  const CONTENT_MAX_LENGTH = 5000;
  const MAX_TAGS = 5;

  // ==================== HANDLERS ====================

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant permission to access your photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Could not select image. Please try again.');
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      if (selectedTags.length >= MAX_TAGS) {
        Alert.alert('Limit Reached', `You can only add up to ${MAX_TAGS} tags.`);
        return;
      }
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    const trimmedTag = customTag.trim().toLowerCase();
    
    if (!trimmedTag) return;

    if (selectedTags.includes(trimmedTag)) {
      Alert.alert('Already Added', 'This tag is already added.');
      setCustomTag('');
      return;
    }

    if (selectedTags.length >= MAX_TAGS) {
      Alert.alert('Limit Reached', `You can only add up to ${MAX_TAGS} tags.`);
      return;
    }

    setSelectedTags([...selectedTags, trimmedTag]);
    setCustomTag('');
  };

  const handleRemoveTag = (tag: string) => {
    setSelectedTags(selectedTags.filter(t => t !== tag));
  };

  const validateForm = (): boolean => {
    if (!content.trim()) {
      Alert.alert('Content Required', 'Please write something before posting.');
      return false;
    }

    if (content.trim().length < 10) {
      Alert.alert('Content Too Short', 'Please write at least 10 characters.');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
  if (!validateForm()) return;

  setIsSubmitting(true);

  try {
    // Si on a une image, on doit utiliser FormData
    if (image) {
      const formData = new FormData();

      // Champs texte
      if (title.trim()) {
        formData.append('title', title.trim());
      }
      formData.append('content', content.trim());
      formData.append('post_type', postType);

      // ⬇️ CORRECTION : is_anonymous en nombre (0 ou 1) pour FormData
      formData.append('is_anonymous', isAnonymous ? '1' : '0');

      // ⬇️ CORRECTION : Tags en JSON string pour FormData
      if (selectedTags.length > 0) {
        formData.append('tags', JSON.stringify(selectedTags));
      }

      // Image
      formData.append('image', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.fileName || `post_${Date.now()}.jpg`,
      } as any);

      console.log('📤 Submitting post with image (FormData)');

      const response = await communityAPI.createPost(formData as any);

      console.log('✅ Post created:', response);

      Alert.alert(
        'Success! 🎉',
        'Your post has been published successfully.',
        [
          {
            text: 'View Post',
            onPress: () => {
              router.replace(`/(auth)/(community)/PostDetail?id=${response.post.id}`);
            },
          },
        ]
      );
    } else {
      // ⬇️ Sans image, on peut envoyer en JSON normal
      const postData: CreatePostData = {
        content: content.trim(),
        post_type: postType,
        is_anonymous: isAnonymous,
      };

      // Ajouter les champs optionnels seulement s'ils existent
      if (title.trim()) {
        postData.title = title.trim();
      }

      if (selectedTags.length > 0) {
        postData.tags = selectedTags;
      }

      console.log('📤 Submitting post (JSON):', postData);

      const response = await communityAPI.createPost(postData);

      console.log('✅ Post created:', response);

      Alert.alert(
        'Success! 🎉',
        'Your post has been published successfully.',
        [
          {
            text: 'View Post',
            onPress: () => {
              router.replace(`/(auth)/(community)/PostDetail?id=${response.post.id}`);
            },
          },
        ]
      );
    }
  } catch (error: any) {
    console.error('❌ Error creating post:', error);

    let errorMessage = 'Could not create post. Please try again.';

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

  const handleCancel = () => {
    if (content.trim() || title.trim() || image || selectedTags.length > 0) {
      Alert.alert(
        'Discard Post?',
        'Are you sure you want to discard this post?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          {
            text: 'Discard',
            style: 'destructive',
            onPress: () => router.back(),
          },
        ]
      );
    } else {
      router.back();
    }
  };

  // ==================== RENDER METHODS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable onPress={handleCancel} style={styles.headerButton}>
        <Ionicons name="close" size={28} color={COLORS.textPrimary} />
      </Pressable>
      <Text style={styles.headerTitle}>Create Post</Text>
      <Pressable
        onPress={handleSubmit}
        disabled={isSubmitting || !content.trim()}
        style={[
          styles.headerButton,
          (!content.trim() || isSubmitting) && styles.headerButtonDisabled,
        ]}
      >
        {isSubmitting ? (
          <ActivityIndicator size="small" color={COLORS.accent} />
        ) : (
          <Text style={[
            styles.postButtonText,
            !content.trim() && styles.postButtonTextDisabled,
          ]}>
            Post
          </Text>
        )}
      </Pressable>
    </View>
  );

  const renderPostTypeSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Post Type</Text>
      <View style={styles.postTypesGrid}>
        {POST_TYPES.map((type) => {
          const isSelected = postType === type.id;
          return (
            <Pressable
              key={type.id}
              style={[
                styles.postTypeCard,
                isSelected && { 
                  borderColor: type.color,
                  backgroundColor: `${type.color}10`,
                },
              ]}
              onPress={() => setPostType(type.id)}
            >
              <View style={[
                styles.postTypeIcon,
                { backgroundColor: isSelected ? type.color : `${type.color}20` }
              ]}>
                <Ionicons
                  name={type.icon as any}
                  size={24}
                  color={isSelected ? COLORS.white : type.color}
                />
              </View>
              <Text style={[
                styles.postTypeLabel,
                isSelected && { color: type.color }
              ]}>
                {type.label}
              </Text>
              {isSelected && (
                <View style={styles.postTypeCheck}>
                  <Ionicons name="checkmark-circle" size={20} color={type.color} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.postTypeDescription}>
        {POST_TYPES.find(t => t.id === postType)?.description}
      </Text>
    </View>
  );

  const renderTitleInput = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Title (Optional)</Text>
        <Text style={styles.charCount}>
          {title.length}/{TITLE_MAX_LENGTH}
        </Text>
      </View>
      <TextInput
        style={styles.titleInput}
        placeholder="Add a catchy title..."
        placeholderTextColor={COLORS.textLight}
        value={title}
        onChangeText={setTitle}
        maxLength={TITLE_MAX_LENGTH}
      />
    </View>
  );

  const renderContentInput = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Content *</Text>
        <Text style={[
          styles.charCount,
          content.length > CONTENT_MAX_LENGTH * 0.9 && { color: COLORS.warning }
        ]}>
          {content.length}/{CONTENT_MAX_LENGTH}
        </Text>
      </View>
      <TextInput
        style={styles.contentInput}
        placeholder="Share your thoughts, experiences, or questions..."
        placeholderTextColor={COLORS.textLight}
        value={content}
        onChangeText={setContent}
        maxLength={CONTENT_MAX_LENGTH}
        multiline
        textAlignVertical="top"
      />
    </View>
  );

  const renderImageSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Image (Optional)</Text>
      
      {image ? (
        <View style={styles.imagePreviewContainer}>
          <Image source={{ uri: image.uri }} style={styles.imagePreview} />
          <Pressable style={styles.removeImageButton} onPress={handleRemoveImage}>
            <Ionicons name="close-circle" size={32} color={COLORS.white} />
          </Pressable>
        </View>
      ) : (
        <Pressable style={styles.imagePickerButton} onPress={handlePickImage}>
          <Ionicons name="image-outline" size={32} color={COLORS.secondary} />
          <Text style={styles.imagePickerText}>Add Image</Text>
        </Pressable>
      )}
    </View>
  );

  const renderTagsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Tags (Optional) • {selectedTags.length}/{MAX_TAGS}
      </Text>

      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <View style={styles.selectedTagsContainer}>
          {selectedTags.map((tag) => (
            <View key={tag} style={styles.selectedTag}>
              <Text style={styles.selectedTagText}>#{tag}</Text>
              <Pressable onPress={() => handleRemoveTag(tag)}>
                <Ionicons name="close-circle" size={18} color={COLORS.white} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* Custom Tag Input */}
      {selectedTags.length < MAX_TAGS && (
        <View style={styles.customTagInputContainer}>
          <TextInput
            style={styles.customTagInput}
            placeholder="Add custom tag..."
            placeholderTextColor={COLORS.textLight}
            value={customTag}
            onChangeText={setCustomTag}
            maxLength={20}
            onSubmitEditing={handleAddCustomTag}
          />
          <Pressable
            style={[
              styles.addTagButton,
              !customTag.trim() && styles.addTagButtonDisabled,
            ]}
            onPress={handleAddCustomTag}
            disabled={!customTag.trim()}
          >
            <Ionicons 
              name="add-circle" 
              size={24} 
              color={customTag.trim() ? COLORS.accent : COLORS.textLight} 
            />
          </Pressable>
        </View>
      )}

      {/* Suggested Tags */}
      {selectedTags.length < MAX_TAGS && (
        <>
          <Text style={styles.suggestedTagsTitle}>Suggested Tags:</Text>
          <View style={styles.suggestedTagsContainer}>
            {SUGGESTED_TAGS.filter(tag => !selectedTags.includes(tag))
              .slice(0, 8)
              .map((tag) => (
                <Pressable
                  key={tag}
                  style={styles.suggestedTag}
                  onPress={() => handleToggleTag(tag)}
                >
                  <Text style={styles.suggestedTagText}>#{tag}</Text>
                </Pressable>
              ))}
          </View>
        </>
      )}
    </View>
  );

  const renderOptionsSection = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Options</Text>
      
      <Pressable
        style={styles.optionRow}
        onPress={() => setIsAnonymous(!isAnonymous)}
      >
        <View style={styles.optionLeft}>
          <View style={[
            styles.optionIconContainer,
            { backgroundColor: 'rgba(184, 164, 245, 0.15)' }
          ]}>
            <Ionicons name="eye-off" size={24} color={COLORS.accentPurple} />
          </View>
          <View style={styles.optionContent}>
            <Text style={styles.optionTitle}>Post Anonymously</Text>
            <Text style={styles.optionDescription}>
              Your name won't be shown on this post
            </Text>
          </View>
        </View>
        <View style={[
          styles.toggle,
          isAnonymous && styles.toggleActive,
        ]}>
          <View style={[
            styles.toggleThumb,
            isAnonymous && styles.toggleThumbActive,
          ]} />
        </View>
      </Pressable>
    </View>
  );

  // ==================== MAIN RENDER ====================

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      {renderHeader()}

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {renderPostTypeSelector()}
          {renderTitleInput()}
          {renderContentInput()}
          {renderImageSection()}
          {renderTagsSection()}
          {renderOptionsSection()}

          {/* Submit Button (Mobile) */}
          <Pressable
            style={[
              styles.submitButton,
              (!content.trim() || isSubmitting) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!content.trim() || isSubmitting}
          >
            <LinearGradient
              colors={[COLORS.accent, COLORS.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitButtonGradient}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Publish Post</Text>
                  <Ionicons name="send" size={20} color={COLORS.white} />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </ScrollView>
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
  container: {
    flex: 1,
  },

  // ========== HEADER ==========
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(79, 179, 180, 0.1)',
  },
  headerButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerButtonDisabled: {
    opacity: 0.4,
  },
  headerTitle: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  postButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.accent,
  },
  postButtonTextDisabled: {
    color: COLORS.textLight,
  },

  // ========== SCROLL VIEW ==========
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // ========== SECTION ==========
  section: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  charCount: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
  },

  // ========== POST TYPE ==========
  postTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  postTypeCard: {
    width: (width - 64) / 2,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(79, 179, 180, 0.2)',
    position: 'relative',
    alignItems: 'center',
  },
  postTypeIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  postTypeLabel: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  postTypeCheck: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  postTypeDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },

  // ========== INPUTS ==========
  titleInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.15)',
  },
  contentInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    minHeight: 160,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.15)',
  },

  // ========== IMAGE ==========
  imagePickerButton: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.secondary,
  },
  imagePickerText: {
    fontSize: FONTS.textMedium,
    color: COLORS.secondary,
    fontWeight: FONTS.weightMedium,
    marginTop: 8,
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 16,
  },

  // ========== TAGS ==========
  selectedTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  selectedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  selectedTagText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.white,
  },
  customTagInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  customTagInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.15)',
  },
  addTagButton: {
    padding: 8,
  },
  addTagButtonDisabled: {
    opacity: 0.4,
  },
  suggestedTagsTitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  suggestedTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestedTag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(79, 179, 180, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(79, 179, 180, 0.2)',
  },
  suggestedTagText: {
    fontSize: FONTS.textSmall,
    color: COLORS.secondary,
    fontWeight: FONTS.weightMedium,
  },

  // ========== OPTIONS ==========
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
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

  // ========== SUBMIT BUTTON ==========
  submitButton: {
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitButtonText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
});