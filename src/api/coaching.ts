import apiClient from './client';
import {
  CoachingSession,
  CoachingMessage,
  CreateSessionData,
  PaginatedResponse,
} from '../types/api';

export const coachingAPI = {
  // Get all sessions
  getSessions: async (
    page = 1
  ): Promise<PaginatedResponse<CoachingSession>> => {
    return await apiClient.get(`/coaching/sessions?page=${page}`);
  },

  // Get active sessions
  getActiveSessions: async (): Promise<CoachingSession[]> => {
    return await apiClient.get('/coaching/sessions/active');
  },

  // Create new session
  createSession: async (
    data: CreateSessionData
  ): Promise<{ message: string; session: CoachingSession }> => {
    return await apiClient.post('/coaching/sessions', data);
  },

  // Get specific session
  getSession: async (sessionId: number): Promise<CoachingSession> => {
    return await apiClient.get(`/coaching/sessions/${sessionId}`);
  },

  // Send message to session
  sendMessage: async (
    sessionId: number,
    message: string
  ): Promise<{
    user_message: CoachingMessage;
    ai_message: CoachingMessage;
  }> => {
    return await apiClient.post(`/coaching/sessions/${sessionId}/messages`, {
      message,
    });
  },

  // Complete session
  completeSession: async (
    sessionId: number
  ): Promise<{ message: string }> => {
    return await apiClient.patch(`/coaching/sessions/${sessionId}/complete`);
  },

  // Delete session
  deleteSession: async (sessionId: number): Promise<{ message: string }> => {
    return await apiClient.delete(`/coaching/sessions/${sessionId}`);
  },
};echo "# caire_app" >> README.md 
git init 
git add README.md 
git commit -m "premier commit" 
git branch -M main 
git remote add origin https://github.com/khalidaattar7-ship-it/caire_app.git
 git push -u origin main
