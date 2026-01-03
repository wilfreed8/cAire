/**
 * Coaching Service
 * Intègre l'API Laravel Backend avec OpenRouter AI
 */

import { coachingAPI } from '../api/coaching';
import { getCoachConfig } from '../config/openrouter';
import type {
  CoachingSession,
  CoachingMessage,
  CreateSessionData,
} from '../types/api';
import { openRouterService } from './operRouterService';

interface ChatResponse {
  userMessage: CoachingMessage;
  aiMessage: CoachingMessage;
}

export class CoachingService {
  /**
   * Créer une nouvelle session de coaching avec message initial
   */
  async createSession(
    coachId: string,
    initialMessage: string = "Hello, I'd like to start a coaching session."
  ): Promise<CoachingSession> {
    try {
      console.log('🎯 Creating coaching session...', { coachId, initialMessage });

      const coachConfig = getCoachConfig(coachId);

      // Créer la session dans le backend Laravel
      const sessionData: CreateSessionData = {
        topic: coachId,
        title: `${coachConfig.name} Session`,
        coach_type: coachId,
        initial_message: initialMessage,
      };

      console.log('📤 Sending to backend:', sessionData);

      const response = await coachingAPI.createSession(sessionData);

      console.log('✅ Session created:', response.session);

      return response.session;
    } catch (error: any) {
      console.error('❌ Failed to create session:', error);
      throw new Error(
        error.message || 'Failed to create coaching session. Please try again.'
      );
    }
  }

  /**
   * Envoyer un message et obtenir la réponse IA
   */
  async sendMessage(
    sessionId: number,
    coachId: string,
    message: string,
    conversationHistory: CoachingMessage[] = []
  ): Promise<ChatResponse> {
    try {
      console.log('💬 Sending message...', { sessionId, message });

      // 1. Envoyer le message utilisateur au backend
      const backendResponse = await coachingAPI.sendMessage(sessionId, message);

      console.log('📥 Backend response received');

      // 2. Si le backend ne génère pas déjà la réponse IA,
      //    on peut la générer ici avec OpenRouter
      if (!backendResponse.ai_message) {
        console.log('🤖 Generating AI response with OpenRouter...');

        // Construire l'historique de conversation
        const messages = openRouterService.buildConversationHistory(
          conversationHistory.map((msg) => ({
            sender: msg.sender,
            message: msg.message,
          }))
        );

        // Ajouter le nouveau message
        messages.push({
          role: 'user',
          content: message,
        });

        // Obtenir la réponse de l'IA
        const aiResponse = await openRouterService.chat(messages, coachId);

        // Créer un objet message AI (normalement fait par le backend)
        const aiMessage: CoachingMessage = {
          id: Date.now(), // Temporaire
          coaching_session_id: sessionId,
          sender: 'ai',
          message: aiResponse,
          suggested_actions: [],
          resources: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        return {
          userMessage: backendResponse.user_message,
          aiMessage: aiMessage,
        };
      }

      return {
        userMessage: backendResponse.user_message,
        aiMessage: backendResponse.ai_message,
      };
    } catch (error: any) {
      console.error('❌ Failed to send message:', error);
      throw new Error(
        error.message || 'Failed to send message. Please try again.'
      );
    }
  }

  /**
   * Générer le message de bienvenue du coach
   */
  async generateWelcomeMessage(
    coachId: string,
    userName?: string
  ): Promise<string> {
    try {
      const coachConfig = getCoachConfig(coachId);

      const greeting = userName ? `Hello ${userName}!` : 'Hello!';

      const welcomePrompt = {
        role: 'user' as const,
        content: `Generate a warm, welcoming first message for a new coaching session. 
        Keep it brief (2-3 sentences), friendly, and ask an open-ended question to start the conversation.
        Do not use the user's name in the greeting.`,
      };

      const welcomeMessage = await openRouterService.chat(
        [welcomePrompt],
        coachId
      );

      return welcomeMessage;
    } catch (error) {
      console.error('Failed to generate welcome message:', error);

      // Fallback messages par coach
      const fallbacks: Record<string, string> = {
        sleep: "Welcome to your sleep coaching session! I'm here to help you improve your sleep quality and establish better rest habits. What brings you here today?",
        stress: "Hello! I'm your stress management coach. Together, we'll explore techniques to help you manage stress and find your calm. What's been on your mind lately?",
        mood: "Hi there! I'm here to support your emotional wellness journey. Let's work together to understand and enhance your mood. How are you feeling today?",
        activity: "Welcome! I'm excited to help you build sustainable, healthy movement habits. Whether you're just starting or looking to enhance your routine, I'm here for you. What are your wellness goals?",
      };

      return (
        fallbacks[coachId] ||
        "Welcome! I'm here to support your wellness journey. How can I help you today?"
      );
    }
  }

  /**
   * Obtenir les suggestions d'actions basées sur le contexte
   */
  async getSuggestedActions(
    coachId: string,
    lastMessage: string
  ): Promise<string[]> {
    try {
      const suggestions = await openRouterService.generateSuggestion(
        lastMessage,
        coachId
      );

      return suggestions.length > 0
        ? suggestions
        : this.getDefaultSuggestions(coachId);
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
      return this.getDefaultSuggestions(coachId);
    }
  }

  /**
   * Suggestions par défaut pour chaque coach
   */
  private getDefaultSuggestions(coachId: string): string[] {
    const defaults: Record<string, string[]> = {
      sleep: [
        'Tell me about your sleep schedule',
        'What keeps you awake at night?',
        'Show me relaxation techniques',
      ],
      stress: [
        'Teach me a breathing exercise',
        "I'm feeling overwhelmed",
        'Help me identify stress triggers',
      ],
      mood: [
        'I want to track my emotions',
        'Help me feel more positive',
        'What is gratitude practice?',
      ],
      activity: [
        'Suggest a quick workout',
        'How can I stay motivated?',
        'What exercises are best for beginners?',
      ],
    };

    return defaults[coachId] || ['Tell me more', 'How can you help?', 'Give me advice'];
  }

  /**
   * Obtenir toutes les sessions actives
   */
  async getActiveSessions(): Promise<CoachingSession[]> {
    try {
      return await coachingAPI.getActiveSessions();
    } catch (error) {
      console.error('Failed to get active sessions:', error);
      return [];
    }
  }

  /**
   * Obtenir une session spécifique avec tous ses messages
   */
  async getSession(sessionId: number): Promise<CoachingSession> {
    try {
      return await coachingAPI.getSession(sessionId);
    } catch (error: any) {
      console.error('Failed to get session:', error);
      throw new Error(error.message || 'Failed to load session');
    }
  }

  /**
   * Terminer une session
   */
  async completeSession(sessionId: number): Promise<void> {
    try {
      await coachingAPI.completeSession(sessionId);
      console.log('✅ Session completed:', sessionId);
    } catch (error) {
      console.error('Failed to complete session:', error);
      throw error;
    }
  }

  /**
   * Supprimer une session
   */
  async deleteSession(sessionId: number): Promise<void> {
    try {
      await coachingAPI.deleteSession(sessionId);
      console.log('✅ Session deleted:', sessionId);
    } catch (error) {
      console.error('Failed to delete session:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const coachingService = new CoachingService();
