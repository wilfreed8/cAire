import React, { useState, useEffect } from 'react';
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
import { router, useLocalSearchParams } from 'expo-router';
import { CommunityPost, PostComment, CreateCommentData } from '@/src/types/api';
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

const POST_TYPE_COLORS = {
  share: '#4fb3b4',
  question: '#b8a4f5',
  achievement: '#6bcf9b',
  support: '#FFB800',
};

const POST_TYPE_LABELS = {
  share: 'Share',
  question: 'Question',
  achievement: 'Achievement',
  support: 'Support',
};

// ==================== MAIN COMPONENT ====================

export default function PostDetailScreen() {
  // ==================== PARAMS ====================
  const params = useLocalSearchParams();
  const postId = Number(params.id);

  // ==================== STATE ====================
  const [post, setPost] = useState<CommunityPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiking, setIsLiking] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Comment form
  const [commentText, setCommentText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [replyToComment, setReplyToComment] = useState<PostComment | null>(null);

  // ==================== EFFECTS ====================

  useEffect(() => {
    if (postId) {
      fetchPostDetail();
    }
  }, [postId]);

  // ==================== API FUNCTIONS ====================

  const fetchPostDetail = async () => {
    setIsLoading(true);
    try {
      const response = await communityAPI.getPost(postId);
      console.log('✅ Post loaded:', response);
      setPost(response);
    } catch (error: any) {
      console.error('❌ Error loading post:', error);
      Alert.alert(
        'Error',
        error.message || 'Could not load post details.',
        [
          {
            text: 'Go Back',
            onPress: () => router.back(),
          },
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleLike = async () => {
    if (!post || isLiking) return;

    setIsLiking(true);
    const previousLikedState = post.is_liked;
    const previousLikesCount = post.likes_count;

    // Optimistic update
    setPost({
      ...post,
      is_liked: !post.is_liked,
      likes_count: post.is_liked ? post.likes_count - 1 : post.likes_count + 1,
    });

    try {
      const response = await communityAPI.toggleLike(postId);
      console.log('✅ Like toggled:', response);

      // Update with server response
      setPost({
        ...post,
        is_liked: response.liked,
        likes_count: response.likes_count,
      });
    } catch (error: any) {
      console.error('❌ Error toggling like:', error);
      
      // Revert optimistic update
      setPost({
        ...post,
        is_liked: previousLikedState,
        likes_count: previousLikesCount,
      });

      Alert.alert('Error', 'Could not like this post. Please try again.');
    } finally {
      setIsLiking(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);

    try {
      const commentData: CreateCommentData = {
        content: commentText.trim(),
        is_anonymous: isAnonymous,
        parent_id: replyToComment?.id || null, 
      };

      const response = await communityAPI.addComment(postId, commentData);
      console.log('✅ Comment added:', response);
      // Refresh post to get updated comments
      await fetchPostDetail();

      // Reset form
      setCommentText('');
      setIsAnonymous(false);
      setReplyToComment(null);

      Alert.alert('Success', '✅ Comment added successfully!');
    } catch (error: any) {
      console.error('❌ Error adding comment:', error);
      Alert.alert('Error', error.message || 'Could not add comment.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // a ete enlever a voir apres 

//   const handleDeleteComment = async (commentId: number) => {
//     Alert.alert(
//       'Delete Comment',
//       'Are you sure you want to delete this comment?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Delete',
//           style: 'destructive',
//           onPress: async () => {
//             try {
//               await communityAPI.deleteComment(commentId);
//               console.log('✅ Comment deleted');
//               await fetchPostDetail();
//               Alert.alert('Success', 'Comment deleted successfully.');
//             } catch (error: any) {
//               console.error('❌ Error deleting comment:', error);
//               Alert.alert('Error', 'Could not delete comment.');
//             }
//           },
//         },
//       ]
//     );
//   };

  const handleReply = (comment: PostComment) => {
    setReplyToComment(comment);
    setCommentText('');
  };

  const cancelReply = () => {
    setReplyToComment(null);
  };

  // ==================== RENDER HELPERS ====================

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  // ==================== RENDER METHODS ====================

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
      </Pressable>
      <Text style={styles.headerTitle}>Post Details</Text>
      <View style={styles.headerRight} />
    </View>
  );

  const renderPostContent = () => {
    if (!post) return null;

    const typeColor = POST_TYPE_COLORS[post.post_type];
    const typeLabel = POST_TYPE_LABELS[post.post_type];

    return (
      <View style={styles.postContainer}>
        {/* Author Info */}
        <View style={styles.authorSection}>
          <Image
            source={{ uri: post.author_avatar || 'https://ui-avatars.com/api/?name=U&background=4fb3b4&color=fff' }}
            style={styles.authorAvatar}
          />
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>{post.author_name || 'Anonymous'}</Text>
            <View style={styles.metaRow}>
              <View style={[styles.typeBadge, { backgroundColor: `${typeColor}20` }]}>
                <Text style={[styles.typeBadgeText, { color: typeColor }]}>
                  {typeLabel}
                </Text>
              </View>
              <Text style={styles.postDate}> • {formatDate(post.created_at)}</Text>
            </View>
          </View>
        </View>

        {/* Title */}
        {post.title && (
          <Text style={styles.postTitle}>{post.title}</Text>
        )}

        {/* Content */}
        <Text style={styles.postContent}>{post.content}</Text>

        {/* Image */}
        {post.image_url && (
          <Image
            source={{ uri: post.image_url }}
            style={styles.postImage}
            resizeMode="cover"
          />
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {post.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsRow}>
          <Pressable 
            style={styles.actionButton} 
            onPress={handleToggleLike}
            disabled={isLiking}
          >
            <Ionicons
              name={post.is_liked ? 'heart' : 'heart-outline'}
              size={24}
              color={post.is_liked ? '#FF6B6B' : COLORS.textSecondary}
            />
            <Text style={[
              styles.actionText,
              post.is_liked && { color: '#FF6B6B' }
            ]}>
              {post.likes_count}
            </Text>
          </Pressable>

          <Pressable style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={22} color={COLORS.textSecondary} />
            <Text style={styles.actionText}>{post.comments_count}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderComment = (comment: PostComment, isReply = false) => (
    <View key={comment.id} style={[styles.commentContainer, isReply && styles.replyContainer]}>
      <Image
        source={{ uri: comment.author_avatar || 'https://ui-avatars.com/api/?name=U&background=b8a4f5&color=fff' }}
        style={styles.commentAvatar}
      />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentAuthor}>{comment.author_name || 'Anonymous'}</Text>
          <Text style={styles.commentDate}>{formatDate(comment.created_at)}</Text>
        </View>
        <Text style={styles.commentText}>{comment.content}</Text>

        {/* Comment Actions */}
        <View style={styles.commentActions}>
          {!isReply && (
            <Pressable onPress={() => handleReply(comment)}>
              <Text style={styles.commentActionText}>Reply</Text>
            </Pressable>
          )}
          {/* TODO: Add delete if it's user's comment */}
        </View>

        {/* Replies */}
        {!isReply && comment.replies && comment.replies.length > 0 && (
          <View style={styles.repliesContainer}>
            {comment.replies.map(reply => renderComment(reply, true))}
          </View>
        )}
      </View>
    </View>
  );

  const renderComments = () => {
    if (!post?.comments || post.comments.length === 0) {
      return (
        <View style={styles.noCommentsContainer}>
          <Ionicons name="chatbubbles-outline" size={48} color={COLORS.textLight} />
          <Text style={styles.noCommentsText}>No comments yet</Text>
          <Text style={styles.noCommentsSubtext}>Be the first to comment!</Text>
        </View>
      );
    }

    return (
      <View style={styles.commentsSection}>
        <Text style={styles.commentsSectionTitle}>
          Comments ({post.comments_count})
        </Text>
        {post.comments.map(comment => renderComment(comment))}
      </View>
    );
  };

  const renderCommentForm = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.commentFormContainer}>
        {/* Reply indicator */}
        {replyToComment && (
          <View style={styles.replyIndicator}>
            <Text style={styles.replyIndicatorText}>
              Replying to {replyToComment.author_name}
            </Text>
            <Pressable onPress={cancelReply}>
              <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
            </Pressable>
          </View>
        )}

        {/* Comment input */}
        <View style={styles.commentInputContainer}>
          <TextInput
            style={styles.commentInput}
            placeholder={replyToComment ? 'Write a reply...' : 'Write a comment...'}
            placeholderTextColor={COLORS.textLight}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            maxLength={1000}
          />
        </View>

        {/* Options row */}
        <View style={styles.commentOptionsRow}>
          <Pressable
            style={styles.anonymousToggle}
            onPress={() => setIsAnonymous(!isAnonymous)}
          >
            <Ionicons
              name={isAnonymous ? 'checkmark-circle' : 'ellipse-outline'}
              size={20}
              color={isAnonymous ? COLORS.accent : COLORS.textSecondary}
            />
            <Text style={[
              styles.anonymousText,
              isAnonymous && { color: COLORS.accent }
            ]}>
              Post anonymously
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.submitButton,
              (!commentText.trim() || isSubmittingComment) && styles.submitButtonDisabled
            ]}
            onPress={handleSubmitComment}
            disabled={!commentText.trim() || isSubmittingComment}
          >
            {isSubmittingComment ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.submitButtonText}>
                  {replyToComment ? 'Reply' : 'Comment'}
                </Text>
                <Ionicons name="send" size={16} color={COLORS.white} />
              </>
            )}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  // ==================== MAIN RENDER ====================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading post...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        {renderHeader()}
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.error} />
          <Text style={styles.errorText}>Post not found</Text>
          <Pressable style={styles.errorButton} onPress={() => router.back()}>
            <Text style={styles.errorButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      {renderHeader()}
      
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderPostContent()}
        {renderComments()}
      </ScrollView>

      {renderCommentForm()}
    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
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
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  headerRight: {
    width: 40,
  },

  // ========== SCROLL VIEW ==========
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // ========== LOADING ==========
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
  },

  // ========== ERROR ==========
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  errorButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
  },
  errorButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },

  // ========== POST CONTAINER ==========
  postContainer: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginBottom: 8,
  },

  // ========== AUTHOR SECTION ==========
  authorSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: FONTS.textTiny,
    fontWeight: FONTS.weightMedium,
  },
  postDate: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },

  // ========== POST CONTENT ==========
  postTitle: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    marginBottom: 12,
    lineHeight: 28,
  },
  postContent: {
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    lineHeight: 24,
    marginBottom: 16,
  },
  postImage: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    marginBottom: 16,
  },

  // ========== TAGS ==========
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(79, 179, 180, 0.1)',
    borderRadius: 12,
  },
  tagText: {
    fontSize: FONTS.textSmall,
    color: COLORS.secondary,
    fontWeight: FONTS.weightMedium,
  },

  // ========== ACTIONS ==========
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(79, 179, 180, 0.1)',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },

  // ========== COMMENTS SECTION ==========
  commentsSection: {
    backgroundColor: COLORS.white,
    padding: 20,
  },
  commentsSectionTitle: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 20,
  },

  // ========== NO COMMENTS ==========
  noCommentsContainer: {
    backgroundColor: COLORS.white,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCommentsText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  noCommentsSubtext: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    marginTop: 4,
  },

  // ========== COMMENT ITEM ==========
  commentContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  replyContainer: {
    marginLeft: 20,
    marginTop: 12,
  },
  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  commentAuthor: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  commentDate: {
    fontSize: FONTS.textTiny,
    color: COLORS.textLight,
  },
  commentText: {
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 16,
  },
  commentActionText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  repliesContainer: {
    marginTop: 12,
  },

  // ========== COMMENT FORM ==========
  commentFormContainer: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(79, 179, 180, 0.1)',
  },
  replyIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(79, 179, 180, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  replyIndicatorText: {
    fontSize: FONTS.textSmall,
    color: COLORS.secondary,
    fontWeight: FONTS.weightMedium,
  },
  commentInputContainer: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
    minHeight: 80,
  },
  commentInput: {
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
    textAlignVertical: 'top',
  },
  commentOptionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  anonymousToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  anonymousText: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  submitButtonDisabled: {
    backgroundColor: 'rgba(79, 179, 180, 0.3)',
  },
  submitButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.white,
  },
});
