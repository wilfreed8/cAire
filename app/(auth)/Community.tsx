import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Dimensions,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { communityAPI } from '@/src/api/community';
import { CommunityPost, PostType } from '@/src/types/api';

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

// ==================== FALLBACK DATA ====================

const TRENDING_TOPICS = [
  { id: '1', label: 'Morning Routine', count: '0' },
  { id: '2', label: 'Sleep Tips', count: '0' },
  { id: '3', label: 'Meditation', count: '0' },
  { id: '4', label: 'Anxiety Support', count: '0' },
  { id: '5', label: 'Mindfulness', count: '0' },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'grid-outline', type: null },
  { id: 'share', label: 'Share', icon: 'heart-outline', type: 'share' },
  { id: 'question', label: 'Questions', icon: 'help-circle-outline', type: 'question' },
  { id: 'achievement', label: 'Wins', icon: 'trophy-outline', type: 'achievement' },
  { id: 'support', label: 'Support', icon: 'people-outline', type: 'support' },
];

// ==================== MAIN COMPONENT ====================

export default function CommunityScreen() {
  // ==================== STATE ====================
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Data
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [trendingTags, setTrendingTags] = useState(TRENDING_TOPICS);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isSearching, setIsSearching] = useState(false);

  // ==================== EFFECTS ====================

  useEffect(() => {
    initializeCommunity();
  }, []);

  useEffect(() => {
    // Debounce search
    if (searchQuery.trim()) {
      const timer = setTimeout(() => {
        handleSearch();
      }, 500);
      return () => clearTimeout(timer);
    } else {
      loadPosts();
    }
  }, [searchQuery]);

  useEffect(() => {
    // Reload when category changes
    if (selectedCategory) {
      loadPosts();
    }
  }, [selectedCategory]);

  // ==================== API FUNCTIONS ====================

  const initializeCommunity = async () => {
    setIsLoading(true);

    try {
      // Vérifier l'authentification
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

      // Charger les données
      await Promise.all([
        loadPosts(),
        loadTrendingTags(),
      ]);

    } catch (error: any) {
      console.error('❌ Community initialization error:', error);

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
        Alert.alert('Error', 'Failed to load community. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadPosts = async (page = 1, append = false) => {
    try {
      console.log('📥 Loading posts...', { page, selectedCategory });

      const params: any = {
        page,
        per_page: 10,
      };

      // Add category filter
      if (selectedCategory !== 'all') {
        const category = CATEGORIES.find(c => c.id === selectedCategory);
        if (category?.type) {
          params.type = category.type;
        }
      }

      const response = await communityAPI.getPosts(params);

      console.log('✅ Posts loaded:', response.data.length);

      if (append) {
        setPosts(prev => [...prev, ...response.data]);
      } else {
        setPosts(response.data);
      }

      setCurrentPage(response.current_page);
      setHasMore(response.current_page < response.last_page);

    } catch (error: any) {
      console.error('❌ Error loading posts:', error);
      // Don't throw - show error but don't crash
      if (!append) {
        Alert.alert('Error', 'Failed to load posts. Please try again.');
      }
    }
  };

  const loadTrendingTags = async () => {
    try {
      console.log('🔥 Loading trending tags...');
      const tags = await communityAPI.getPopularTags();
      
      const formattedTags = tags.slice(0, 5).map((tag, index) => ({
        id: String(index + 1),
        label: tag.name,
        count: tag.count > 1000 ? `${(tag.count / 1000).toFixed(1)}k` : String(tag.count),
      }));

      setTrendingTags(formattedTags);
      console.log('✅ Trending tags loaded:', formattedTags.length);

    } catch (error: any) {
      console.error('❌ Error loading trending tags:', error);
      // Use fallback data
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadPosts();
      return;
    }

    setIsSearching(true);

    try {
      console.log('🔍 Searching posts:', searchQuery);
      const response = await communityAPI.search(searchQuery);
      
      setPosts(response.data);
      console.log('✅ Search results:', response.data.length);

    } catch (error: any) {
      console.error('❌ Search error:', error);
      Alert.alert('Error', 'Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      loadPosts(1, false),
      loadTrendingTags(),
    ]);
    setIsRefreshing(false);
  };

  const handleLoadMore = async () => {
    if (!hasMore || isLoading) return;
    await loadPosts(currentPage + 1, true);
  };

  // ==================== POST ACTIONS ====================

  const handleLike = async (postId: number) => {
    try {
      // Optimistic update
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                is_liked: !post.is_liked,
                likes_count: post.is_liked ? post.likes_count - 1 : post.likes_count + 1,
              }
            : post
        )
      );

      console.log('❤️ Toggling like for post:', postId);
      const response = await communityAPI.toggleLike(postId);
      
      // Update with server response
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId
            ? { ...post, is_liked: response.liked, likes_count: response.likes_count }
            : post
        )
      );

      console.log('✅ Like toggled:', response.liked);

    } catch (error: any) {
      console.error('❌ Like error:', error);
      
      // Revert optimistic update
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                is_liked: !post.is_liked,
                likes_count: post.is_liked ? post.likes_count + 1 : post.likes_count - 1,
              }
            : post
        )
      );

      Alert.alert('Error', 'Failed to like post. Please try again.');
    }
  };

  // const handleSave = async (postId: number) => {
  //   try {
  //     // TODO: Implement save functionality when endpoint is available
  //     console.log('💾 Save post:', postId);
      
  //     // Optimistic update for now
  //     setPosts(prevPosts =>
  //       prevPosts.map(post =>
  //         post.id === postId
  //           ? { ...post, is_saved: !post.is_saved }
  //           : post
  //       )
  //     );

  //   } catch (error: any) {
  //     console.error('❌ Save error:', error);
  //   }
  // };

  const handleComment = (postId: number) => {
    console.log('💬 Open comments for post:', postId);
    // TODO: Navigate to post detail with comments
    router.push(`/(auth)/(community)/PostDetail?id=${postId}`);
  };

  const handleShare = (postId: number) => {
    console.log('🔗 Share post:', postId);
    // TODO: Implement share functionality
    Alert.alert('Share', 'Share functionality coming soon!');

  };

  const handleTrendingTagPress = (tag: string) => {
    setSearchQuery(tag);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  // ==================== HELPERS ====================

  const getAuthorAvatar = (post: CommunityPost): string => {
    if (post.is_anonymous) {
      return '🎭';
    }
    
    if (post.author_avatar) {
      return post.author_avatar;
    }

    // Generate emoji based on author name
    const emojis = ['👤', '👨', '👩', '🧑', '👨‍💼', '👩‍💼', '🧑‍💼'];
    const index = (post.author_name?.charCodeAt(0) || 0) % emojis.length;
    return emojis[index];
  };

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

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // ==================== LOADING STATE ====================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading community...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Ionicons name="people-circle-outline" size={64} color={COLORS.accent} />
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
      <Text style={styles.headerTitle}>Community</Text>
      <View style={styles.headerRight}>
        <Pressable style={styles.headerButton}>
          <Ionicons name="funnel-outline" size={20} color={COLORS.primary} />
        </Pressable>
        <Pressable style={styles.headerButton}>
          <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
          <View style={styles.notificationDot} />
        </Pressable>
      </View>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchSection}>
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color={COLORS.textLight} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search posts, topics, or people..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {(searchQuery.length > 0 || isSearching) && (
          <View>
            {isSearching ? (
              <ActivityIndicator size="small" color={COLORS.secondary} />
            ) : (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
              </Pressable>
            )}
          </View>
        )}
      </View>
    </View>
  );

  const renderTrendingTopics = () => (
    <View style={styles.trendingSection}>
      <View style={styles.trendingHeader}>
        <Ionicons name="flame" size={18} color={COLORS.secondary} />
        <Text style={styles.trendingTitle}>Trending Now</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.trendingScroll}
      >
        {trendingTags.map((topic) => (
          <Pressable 
            key={topic.id} 
            style={styles.trendingChip}
            onPress={() => handleTrendingTagPress(topic.label)}
          >
            <Text style={styles.trendingLabel}>#{topic.label}</Text>
            <Text style={styles.trendingCount}>{topic.count}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  const renderCategories = () => (
    <View style={styles.categoriesSection}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
      >
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <Pressable
              key={category.id}
              style={[
                styles.categoryChip,
                isSelected && styles.categoryChipSelected,
              ]}
              onPress={() => handleCategoryChange(category.id)}
            >
              <Ionicons
                name={category.icon as any}
                size={18}
                color={isSelected ? COLORS.white : COLORS.textSecondary}
              />
              <Text
                style={[
                  styles.categoryLabel,
                  isSelected && styles.categoryLabelSelected,
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderGuidelinesBanner = () => (
    <View style={styles.guidelinesSection}>
      <LinearGradient
        colors={['rgba(107, 207, 155, 0.1)', 'rgba(79, 179, 180, 0.05)']}
        style={styles.guidelinesBanner}
      >
        <View style={styles.guidelinesIcon}>
          <Ionicons name="shield-checkmark" size={22} color={COLORS.accent} />
        </View>
        <View style={styles.guidelinesContent}>
          <Text style={styles.guidelinesTitle}>Community Guidelines</Text>
          <Text style={styles.guidelinesText}>
            Be kind, respectful, and supportive. This is a safe space for everyone.
          </Text>
        </View>
        <Pressable style={styles.guidelinesButton}>
          <Text style={styles.guidelinesButtonText}>Learn More</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );

  const renderPostCard = (post: CommunityPost) => {
    const avatar = getAuthorAvatar(post);
    const categoryColor = getCategoryBadgeColor(post.post_type);

    return (
      <View key={post.id} style={styles.postCard}>
        {/* Author Header */}
        <View style={styles.postHeader}>
          <View style={styles.authorInfo}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarEmoji}>{avatar}</Text>
            </View>
            <View style={styles.authorDetails}>
              <View style={styles.authorNameRow}>
                <Text style={styles.authorName}>
                  {post.is_anonymous ? 'Anonymous' : post.author_name}
                </Text>
              </View>
              <View style={styles.authorMeta}>
                <Text style={styles.timestamp}>{formatTimestamp(post.created_at)}</Text>
              </View>
            </View>
          </View>
          <Pressable style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textLight} />
          </Pressable>
        </View>

        {/* Category Badge */}
        <View style={[styles.categoryBadge, { backgroundColor: `${categoryColor}20` }]}>
          <Text style={[styles.categoryBadgeText, { color: categoryColor }]}>
            {post.post_type.charAt(0).toUpperCase() + post.post_type.slice(1)}
          </Text>
        </View>

        {/* Post Content */}
        <View style={styles.postContent}>
          {post.title && <Text style={styles.postTitle}>{post.title}</Text>}
          <Text style={styles.postText} numberOfLines={3}>
            {post.content}
          </Text>
          <Pressable onPress={() => handleComment(post.id)}>
            <Text style={styles.readMore}>Read more</Text>
          </Pressable>
        </View>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {post.tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>#{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Engagement Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Ionicons name="heart" size={14} color={COLORS.accent} />
            <Text style={styles.statText}>{post.likes_count}</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="chatbubble" size={14} color={COLORS.secondary} />
            <Text style={styles.statText}>{post.comments_count}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={styles.actionButton}
            onPress={() => handleLike(post.id)}
          >
            <Ionicons
              name={post.is_liked ? 'heart' : 'heart-outline'}
              size={22}
              color={post.is_liked ? COLORS.accent : COLORS.textSecondary}
            />
            <Text
              style={[
                styles.actionText,
                post.is_liked && styles.actionTextActive,
              ]}
            >
              Like
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => handleComment(post.id)}
          >
            <Ionicons
              name="chatbubble-outline"
              size={22}
              color={COLORS.textSecondary}
            />
            <Text style={styles.actionText}>Comment</Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={() => handleShare(post.id)}
          >
            <Ionicons
              name="share-outline"
              size={22}
              color={COLORS.textSecondary}
            />
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="chatbubbles-outline" size={64} color={COLORS.textLight} />
      <Text style={styles.emptyStateTitle}>No posts found</Text>
      <Text style={styles.emptyStateText}>
        {searchQuery 
          ? 'Try adjusting your search terms'
          : 'Be the first to share something!'}
      </Text>
      {!searchQuery && (
        <Pressable 
          style={styles.emptyStateButton}
          onPress={() => router.push('/(auth)/(community)/CreatePost')}
        >
          <Text style={styles.emptyStateButtonText}>Create Post</Text>
        </Pressable>
      )}
    </View>
  );

  const renderMyPost = () => (
    <Pressable 
      style={styles.mypostfab} 
      onPress={() => router.push('/(auth)/(community)/MyPost')}
    >
      <LinearGradient
        colors={["#6FA8DC", "#9fddecff"]}
        style={styles.mypostfabGradient}
      >
        <Ionicons name="eye" size={28} color={COLORS.white} /><Text style={{color:"white"}}>myPosts</Text>
      </LinearGradient>
    </Pressable>
  );
  const renderFAB = () => (
    <Pressable 
      style={styles.fab} 
      onPress={() => router.push('/(auth)/(community)/CreatePost')}
    >
      <LinearGradient
        colors={[COLORS.accent, COLORS.secondary]}
        style={styles.fabGradient}
      >
        <Ionicons name="add" size={28} color={COLORS.white} />
      </LinearGradient>
    </Pressable>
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
        {renderSearchBar()}
        {renderTrendingTopics()}
        {renderCategories()}
        {renderGuidelinesBanner()}

        {/* Posts Feed */}
        <View style={styles.feedSection}>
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

      {/* Floating Action Button */}
      {renderFAB()}
      {renderMyPost()}
    </SafeAreaView>
  );
}

// ==================== STYLES (identiques + nouveaux) ====================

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

  // Empty state
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateTitle: {
    marginTop: 16,
    fontSize: FONTS.titleSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  emptyStateText: {
    marginTop: 8,
    fontSize: FONTS.textMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  emptyStateButton: {
    marginTop: 24,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyStateButtonText: {
    color: COLORS.white,
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
  },

  // Load more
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

  // ... (tous les autres styles identiques à votre code original)
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cardBorder,
  },
  headerTitle: {
    fontSize: FONTS.titleMedium,
    fontWeight: FONTS.weightBold,
    color: COLORS.textPrimary,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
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
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff6b6b',
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.textMedium,
    color: COLORS.textPrimary,
  },
  trendingSection: {
    paddingVertical: 8,
  },
  trendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 6,
  },
  trendingTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  trendingScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  trendingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: 6,
  },
  trendingLabel: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  trendingCount: {
    fontSize: FONTS.textTiny,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textLight,
  },
  categoriesSection: {
    paddingVertical: 16,
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: 6,
  },
  categoryChipSelected: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  categoryLabel: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  categoryLabelSelected: {
    color: COLORS.white,
  },
  guidelinesSection: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  guidelinesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(107, 207, 155, 0.2)',
  },
  guidelinesIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(107, 207, 155, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  guidelinesContent: {
    flex: 1,
  },
  guidelinesTitle: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  guidelinesText: {
    fontSize: FONTS.textSmall,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  guidelinesButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(107, 207, 155, 0.15)',
    borderRadius: 12,
  },
  guidelinesButtonText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.accent,
  },
  feedSection: {
    paddingTop: 16,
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
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(79, 179, 180, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarEmoji: {
    fontSize: 24,
  },
  authorDetails: {
    flex: 1,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  authorName: {
    fontSize: FONTS.textLarge,
    fontWeight: FONTS.weightSemiBold,
    color: COLORS.textPrimary,
  },
  authorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timestamp: {
    fontSize: FONTS.textSmall,
    color: COLORS.textLight,
  },
  moreButton: {
    padding: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(79, 179, 180, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryBadgeText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
  postContent: {
    marginBottom: 16,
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
    marginBottom: 8,
  },
  readMore: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.secondary,
  },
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
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    gap: 20,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: FONTS.textSmall,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: FONTS.textMedium,
    fontWeight: FONTS.weightMedium,
    color: COLORS.textSecondary,
  },
  actionTextActive: {
    color: COLORS.accent,
  },
  actionTextActivePurple: {
    color: COLORS.accentPurple,
  },
  mypostfab: {
    position: 'absolute',
    bottom: Platform.OS === 'android' ? 80 : 24,
    left: 20,
    width: 500,
    height: "auto",
    borderRadius: 30,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'android' ? 80 : 24,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  fabGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mypostfabGradient: {
    width: 120,
    height: 50,
    borderRadius: 30,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bottomSpacing: {
    height: Platform.OS === 'android' ? 40 : 20,
  },
});