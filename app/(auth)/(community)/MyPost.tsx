import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { communityAPI } from '@/src/api/community';
import { CommunityPost, PostType } from '@/src/types/api';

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
  cardBorder: 'rgba(79, 179, 180, 0.12)',
  shadow: 'rgba(26, 44, 91, 0.08)',
  danger: '#ff6b6b',
  dangerLight: 'rgba(255, 107, 107, 0.1)',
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

// ==================== MAIN COMPONENT ====================

export default function MyPostsScreen() {
  // ==================== STATE ====================
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeletingPost, setIsDeletingPost] = useState<number | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Data
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // ==================== EFFECTS ====================

  useEffect(() => {
    initializeMyPosts();
  }, []);

  // ==================== API FUNCTIONS ====================

  const initializeMyPosts = async () => {
    setIsLoading(true);

    try {
      console.log('🔐 Checking authentication...');
      const token = await SecureStore.getItemAsync('authToken');

      if (!token) {
        console.error('❌ No token found');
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

      await loadMyPosts();

    } catch (error: any) {
      console.error('❌ MyPosts initialization error:', error);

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
        Alert.alert('Error', 'Failed to load your posts. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadMyPosts = async (page = 1, append = false) => {
    try {
      console.log('📥 Loading my posts...', { page });

      const params = {
        page,
        per_page: 10,
      };

      const response = await communityAPI.getMyPosts(params);

      console.log('✅ My posts loaded:', response.data.length);

      if (append) {
        setPosts(prev => [...prev, ...response.data]);
      } else {
        setPosts(response.data);
      }

      setCurrentPage(response.current_page);
      setHasMore(response.current_page < response.last_page);

    } catch (error: any) {
      console.error('❌ Error loading my posts:', error);
      if (!append) {
        Alert.alert('Error', 'Failed to load your posts. Please try again.');
      }
    }
  };

  const handleDeletePost = async (postId: number) => {
    setIsDeletingPost(postId);

    try {
      console.log('🗑️ Deleting post:', postId);
      await communityAPI.deletePost(postId);

      // Remove from local state
      setPosts(prev => prev.filter(post => post.id !== postId));
      setDeleteConfirmId(null);

      console.log('✅ Post deleted successfully');
      
      Alert.alert('Success', 'Post deleted successfully');

    } catch (error: any) {
      console.error('❌ Delete error:', error);
      Alert.alert('Error', error.message || 'Failed to delete post. Please try again.');
    } finally {
      setIsDeletingPost(null);
    }
  };

  const confirmDelete = (postId: number) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setDeleteConfirmId(null),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => handleDeletePost(postId),
        },
      ]
    );
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadMyPosts(1, false);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoading) return;
    await loadMyPosts(currentPage + 1, true);
  };

  // ==================== NAVIGATION ====================

  const handleViewPost = (postId: number) => {
    router.push(`/(auth)/(community)/PostDetail?id=${postId}`);
  };

  const handleEditPost = (postId: number) => {
    // TODO: Navigate to edit screen when created
    Alert.alert('Coming Soon', 'Post editing will be available soon!');
  };

  // ==================== HELPERS ====================

  const getCategoryBadgeColor = (type: PostType): string => {
    switch (type) {
      case 'share': return COLORS.accent;
      case 'question': return COLORS.secondary;
      case 'achievement': return '#FFB800';
      case 'support': return COLORS.accentPurple;
      default: return COLORS.secondary;
    }
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getImageUrl = (url: string): string => {
    if (url.startsWith('http')) return url;
    return `http://localhost:8000${url}`;
  };

  // ==================== LOADING STATE ====================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading your posts...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Ionicons name="lock-closed-outline" size={64} color={COLORS.accent} />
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
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
      </Pressable>
      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>My Posts</Text>
        <Text style={styles.headerSubtitle}>
          {posts.length} {posts.length === 1 ? 'post' : 'posts'}
        </Text>
      </View>
      <View style={styles.headerRight}>
        <Pressable 
          style={styles.headerButton}
          onPress={() => router.push('/(auth)/(community)/CreatePost')}
        >
          <Ionicons name="add" size={20} color={COLORS.primary} />
        </Pressable>
      </View>
    </View>
  );

  const renderPostCard = (post: CommunityPost) => {
    const categoryColor = getCategoryBadgeColor(post.post_type);
    const isDeleting = isDeletingPost === post.id;

    return (
      <View 
        key={post.id} 
        style={[
          styles.postCard,
          isDeleting && styles.postCardDeleting,
        ]}
      >
        {/* Post Type Badge */}
        <View style={styles.postCardHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}20` }]}>
            <Text style={[styles.categoryBadgeText, { color: categoryColor }]}>
              {post.post_type.charAt(0).toUpperCase() + post.post_type.slice(1)}
            </Text>
          </View>

          {post.is_anonymous && (
            <View style={styles.anonymousBadge}>
              <Ionicons name="eye-off" size={14} color={COLORS.textLight} />
              <Text style={styles.anonymousText}>Anonymous</Text>
            </View>
          )}

          <View style={styles.timestampContainer}>
            <Ionicons name="time-outline" size={14} color={COLORS.textLight} />
            <Text style={styles.timestamp}>{formatTimestamp(post.created_at)}</Text>
          </View>
        </View>

        {/* Post Content */}
        <Pressable onPress={() => handleViewPost(post.id)} style={styles.postContent}>
          {post.title && <Text style={styles.postTitle}>{post.title}</Text>}
          <Text style={styles.postText} numberOfLines={3}>
            {post.content}
          </Text>
        </Pressable>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {post.tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
            {post.tags.length > 3 && (
              <Text style={styles.tagMore}>+{post.tags.length - 3} more</Text>
            )}
          </View>
        )}

        {/* Engagement Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="heart" size={16} color={COLORS.accent} />
            <Text style={styles.statText}>{post.likes_count}</Text>
            <Text style={styles.statLabel}>likes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="chatbubble" size={16} color={COLORS.secondary} />
            <Text style={styles.statText}>{post.comments_count}</Text>
            <Text style={styles.statLabel}>comments</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={styles.actionButton}
            onPress={() => handleViewPost(post.id)}
          >
            <Ionicons name="eye-outline" size={20} color={COLORS.secondary} />
            <Text style={styles.actionButtonText}>View</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => handleEditPost(post.id)}
          >
            <Ionicons name="create-outline" size={20} color={COLORS.accentPurple} />
            <Text style={styles.actionButtonText}>Edit</Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => confirmDelete(post.id)}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={COLORS.danger} />
            ) : (
              <>
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                <Text style={[styles.actionButtonText, styles.deleteButtonText]}>
                  Delete
                </Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Deleting Overlay */}
        {isDeleting && (
          <View style={styles.deletingOverlay}>
            <ActivityIndicator size="large" color={COLORS.white} />
            <Text style={styles.deletingText}>Deleting...</Text>
          </View>
        )}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyStateIcon}>
        <Ionicons name="document-text-outline" size={64} color={COLORS.textLight} />
      </View>
      <Text style={styles.emptyStateTitle}>No posts yet</Text>
      <Text style={styles.emptyStateText}>
        You haven't created any posts yet.{'\n'}
        Share your thoughts with the community!
      </Text>
      <Pressable 
        style={styles.emptyStateButton}
        onPress={() => router.push('/(auth)/(community)/CreatePost')}
      >
        <LinearGradient
          colors={[COLORS.accent, COLORS.secondary]}
          style={styles.emptyStateButtonGradient}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.emptyStateButtonText}>Create Your First Post</Text>
        </LinearGradient>
      </Pressable>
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
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
          if (isCloseToBottom && hasMore && !isLoading) {
            handleLoadMore();
          }
        }}
        scrollEventThrottle={400}
      >
        {/* Stats Banner */}
        {posts.length > 0 && (
          <View style={styles.statsBanner}>
            <LinearGradient
              colors={['rgba(107, 207, 155, 0.1)', 'rgba(79, 179, 180, 0.05)']}
              style={styles.statsBannerGradient}
            >
              <View style={styles.statsBannerItem}>
                <Text style={styles.statsBannerValue}>
                  {posts.reduce((sum, post) => sum + post.likes_count, 0)}
                </Text>
                <Text style={styles.statsBannerLabel}>Total Likes</Text>
              </View>
              <View style={styles.statsBannerDivider} />
              <View style={styles.statsBannerItem}>
                <Text style={styles.statsBannerValue}>
                  {posts.reduce((sum, post) => sum + post.comments_count, 0)}
                </Text>
                <Text style={styles.statsBannerLabel}>Total Comments</Text>
              </View>
              <View style={styles.statsBannerDivider} />
              <View style={styles.statsBannerItem}>
                <Text style={styles.statsBannerValue}>{posts.length}</Text>
                <Text style={styles.statsBannerLabel}>Posts</Text>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Posts List */}
        <View style={styles.postsSection}>
          {posts.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              {posts.map((post) => renderPostCard(post))}
              
              {/* Load More Indicator */}
              {hasMore && (
                <View style={styles.loadMoreContainer}>
                  <ActivityIndicator size="small" color={COLORS.accent} />
                  <Text style={styles.loadMoreText}>Loading more posts...</Text>
                </View>
              )}
            </>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Platform.OS === 'android' ? 80 : 24,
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

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    marginTop: 2,
  },
  headerRight: {
    width: 40,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },

  // Stats Banner
  statsBanner: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  statsBannerGradient: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(107, 207, 155, 0.2)',
  },
  statsBannerItem: {
    alignItems: 'center',
    flex: 1,
  },
  statsBannerValue: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.accent,
    marginBottom: 4,
  },
  statsBannerLabel: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },
  statsBannerDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.cardBorder,
  },

  // Posts Section
  postsSection: {
    paddingTop: 8,
  },
  postCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 3,
    position: 'relative',
  },
  postCardDeleting: {
    opacity: 0.6,
  },
  postCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  categoryBadgeText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
  },
  anonymousBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: COLORS.dangerLight,
    borderRadius: 8,
  },
  anonymousText: {
    fontSize: FONTS.textTiny,
    color: COLORS.textLight,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  timestamp: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
  },

  // Post Content
  postContent: {
    marginBottom: 12,
  },
  postTitle: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 8,
    lineHeight: 24,
  },
  postText: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },

  // Tags
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    backgroundColor: 'rgba(107, 207, 155, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  tagText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.accent,
  },
  tagMore: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
    alignSelf: 'center',
  },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  statText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.cardBorder,
  },

  // Actions
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(79, 179, 180, 0.05)',
  },
  actionButtonText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  deleteButton: {
    backgroundColor: COLORS.dangerLight,
  },
  deleteButtonText: {
    color: COLORS.danger,
  },

  // Deleting Overlay
  deletingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(26, 44, 91, 0.8)',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  deletingText: {
    color: COLORS.white,
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(107, 207, 155, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  emptyStateButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyStateButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  emptyStateButtonText: {
    color: COLORS.white,
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // Load More
  loadMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  loadMoreText: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
  },

  bottomSpacing: {
    height: Platform.OS === 'android' ? 40 : 20,
  },
});
