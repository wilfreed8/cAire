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
    console.log('========================================');
    console.log('📤 CREATING SESSION - FULL DEBUG');
    console.log('========================================');
    console.log('1. Raw data received:', data);
    console.log('2. Data type:', typeof data);
    console.log('3. Data keys:', Object.keys(data));
    console.log('4. topic:', data.topic);
    console.log('5. title:', data.title);
    console.log('6. coach_type:', data.coach_type);
    console.log('7. initial_message:', data.initial_message);
    console.log('8. Has initial_message?:', 'initial_message' in data);
    console.log('9. JSON.stringify:', JSON.stringify(data, null, 2));
    console.log('========================================');
    
    // Vérification avant envoi
    if (!data.initial_message) {
      console.warn('⚠️ WARNING: initial_message is NULL or undefined');
      console.log('This might cause backend errors if required');
    }
    
    const result = await apiClient.post('/coaching/sessions', data);
    console.log('✅ Session created:', result);
    return result as { message: string; session: CoachingSession };
  },

  // Get specific session
  getSession: async (sessionId: number): Promise<CoachingSession> => {
    return await apiClient.get(`/coaching/sessions/${sessionId}`);
  },

  // Get session with all messages (historique complet)
  getSessionWithMessages: async (sessionId: number): Promise<CoachingSession> => {
    console.log('📥 Loading session with messages:', sessionId);
    const session = await apiClient.get(`/coaching/sessions/${sessionId}`);
    console.log('✅ Session loaded with', session.messages?.length || 0, 'messages');
    return session as CoachingSession;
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
};