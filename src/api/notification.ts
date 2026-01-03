import apiClient from './client';
import { Notification, PaginatedResponse } from '../types/api';

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * NOTIFICATION API
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Handles all notification-related API requests:
 * - Get all notifications (paginated)
 * - Get unread notifications
 * - Mark as read (single/all)
 * - Delete notifications (single/all)
 */

export const notificationAPI = {
  /**
   * Get all notifications (paginated)
   * 
   * @param page - Page number (default: 1)
   * @param perPage - Items per page (default: 20)
   * @returns Paginated list of notifications
   */
  getAll: async (
    page = 1,
    perPage = 20
  ): Promise<PaginatedResponse<Notification>> => {
    return await apiClient.get<PaginatedResponse<Notification>>(
      `/notifications?page=${page}&per_page=${perPage}`
    );
  },

  /**
   * Get unread notifications
   * 
   * @returns List of unread notifications with count
   */
  getUnread: async (): Promise<{
    notifications: Notification[];
    count: number;
  }> => {
    return await apiClient.get('/notifications/unread');
  },

  /**
   * Mark a specific notification as read
   * 
   * @param notificationId - ID of the notification to mark as read
   * @returns Success message
   */
  markAsRead: async (notificationId: number): Promise<{ message: string }> => {
    return await apiClient.patch(`/notifications/${notificationId}/read`);
  },

  /**
   * Mark all notifications as read
   * 
   * @returns Success message
   */
  markAllAsRead: async (): Promise<{ message: string }> => {
    return await apiClient.post('/notifications/mark-all-read');
  },

  /**
   * Delete a specific notification
   * 
   * @param notificationId - ID of the notification to delete
   * @returns Success message
   */
  delete: async (notificationId: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/notifications/${notificationId}`);
  },

  /**
   * Delete all notifications
   * 
   * @returns Success message
   */
  deleteAll: async (): Promise<{ message: string }> => {
    return await apiClient.delete('/notifications');
  },
};
