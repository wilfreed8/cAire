import apiClient from './client';
import {
  CommunityPost,
  CreatePostData,
  CreateCommentData,
  PostComment,
  PaginatedResponse,
} from '../types/api';

export const communityAPI = {
  // Get all posts (feed)
  getPosts: async (params?: {
    page?: number;
    type?: string;
    tag?: string;
    per_page?: number;
  }): Promise<PaginatedResponse<CommunityPost>> => {
    const queryParams = new URLSearchParams(
      params as Record<string, string>
    ).toString();
    return await apiClient.get(`/posts?${queryParams}`);
  },

  // Get user's own posts
  getMyPosts: async (page = 1): Promise<PaginatedResponse<CommunityPost>> => {
    return await apiClient.get(`/posts/my?page=${page}`);
  },

  // Get specific post
  getPost: async (postId: number): Promise<CommunityPost> => {
    return await apiClient.get(`/posts/${postId}`);
  },

  // Create new post
  createPost: async (
    data: CreatePostData
  ): Promise<{ message: string; post: CommunityPost }> => {
    if (data.image) {
      const formData = new FormData();
      formData.append('title', data.title || '');
      formData.append('content', data.content);
      formData.append('post_type', data.post_type);
      if (data.tags) {
        formData.append('tags', JSON.stringify(data.tags));
      }
      if (data.is_anonymous !== undefined) {
        formData.append('is_anonymous', data.is_anonymous.toString());
      }
      formData.append('image', data.image as any);

      return await apiClient.upload('/posts', formData);
    }

    return await apiClient.post('/posts', data);
  },

  // Update post
  updatePost: async (
    postId: number,
    data: Partial<CreatePostData>
  ): Promise<{ message: string; post: CommunityPost }> => {
    return await apiClient.put(`/posts/${postId}`, data);
  },

  // Delete post
  deletePost: async (postId: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/posts/${postId}`);
  },

  // Toggle like on post
  toggleLike: async (
    postId: number
  ): Promise<{ message: string; liked: boolean; likes_count: number }> => {
    return await apiClient.post(`/posts/${postId}/like`);
  },

  // Add comment
  addComment: async (
    postId: number,
    data: CreateCommentData
  ): Promise<{ message: string; comment: PostComment }> => {
    return await apiClient.post(`/posts/${postId}/comments`, data);
  },

  // Delete comment
  deleteComment: async (commentId: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/comments/${commentId}`);
  },

  // Get trending posts
  getTrending: async (): Promise<CommunityPost[]> => {
    return await apiClient.get('/posts/trending');
  },

  // Search posts
  search: async (
    query: string
  ): Promise<PaginatedResponse<CommunityPost>> => {
    return await apiClient.get(`/posts/search?query=${encodeURIComponent(query)}`);
  },

  // Get popular tags
  getPopularTags: async (): Promise<{ name: string; count: number }[]> => {
    return await apiClient.get('/posts/tags/popular');
  },
};