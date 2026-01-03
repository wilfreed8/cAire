/**
 * Chat History Service
 * Gère le chargement et la sauvegarde de l'historique des conversations
 */

import { coachingAPI } from '../api/coaching';
import type { CoachingSession, CoachingMessage } from '../types/api';
import { openRouterService } from './operRouterService';

export class ChatHistoryService {
  /**
   * Charger une session existante avec tout son historique
   */
  async loadSession(sessionId: number): Promise<{
    session: CoachingSession;
    messages: CoachingMessage[];
  }> {
    try {
      console.log('📖 Loading session history:', sessionId);

      const session = await coachingAPI.getSessionWithMessages(sessionId);

      // Extraire les messages
      const messages = session.messages || [];

      console.log('✅ Loaded', messages.length, 'messages from history');

      return {
        session,
        messages: messages.sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        ),
      };
    } catch (error: any) {
      console.error('❌ Failed to load session history:', error);
      throw new Error('Failed to load conversation history');
    }
  }

  /**
   * Sauvegarder un message utilisateur dans la DB
   */
  async saveUserMessage(
    sessionId: number,
    message: string
  ): Promise<CoachingMessage> {
    try {
      console.log('💾 Saving user message to database...');

      const response = await coachingAPI.sendMessage(sessionId, message);

      console.log('✅ User message saved to database');

      return response.user_message;
    } catch (error: any) {
      console.error('❌ Failed to save user message:', error);
      throw new Error('Failed to save message to database');
    }
  }

  /**
   * Sauvegarder une réponse IA dans la DB
   * Note: Normalement, le backend devrait générer la réponse IA
   * Cette méthode est un fallback si on génère l'IA côté client
   */
  async saveAIMessage(
    sessionId: number,
    aiResponse: string
  ): Promise<CoachingMessage> {
    try {
      console.log('💾 Saving AI message to database...');

      // TODO: Créer un endpoint backend spécifique pour sauvegarder les messages IA
      // Pour l'instant, on retourne un objet local
      const aiMessage: CoachingMessage = {
        id: Date.now(),
        coaching_session_id: sessionId,
        sender: 'ai',
        message: aiResponse,
        suggested_actions: [],
        resources: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      console.log('✅ AI message prepared (local)');

      return aiMessage;
    } catch (error: any) {
      console.error('❌ Failed to save AI message:', error);
      throw error;
    }
  }

  /**
   * Charger ou créer une session pour un coach
   */
  async loadOrCreateSession(
    coachId: string,
    coachName: string
  ): Promise<{
    session: CoachingSession;
    messages: CoachingMessage[];
    isNew: boolean;
  }> {
    try {
      console.log('🔍 Looking for existing session for coach:', coachId);

      // Chercher une session active existante
      const activeSessions = await coachingAPI.getActiveSessions();
      const existingSession = activeSessions.find(
        (s) => s.topic === coachId && s.status === 'active'
      );

      if (existingSession) {
        console.log('✅ Found existing session:', existingSession.id);

        // Charger l'historique complet
        const { session, messages } = await this.loadSession(existingSession.id);

        return {
          session,
          messages,
          isNew: false,
        };
      }

      // Créer une nouvelle session
      console.log('📝 Creating new session for:', coachId);

      const response = await coachingAPI.createSession({
        coach_type: coachId,
        topic: coachId,
        title: `${coachName} Session`,
        initial_message: null, // Pas de message initial, on va générer le welcome message
      });

      console.log('✅ New session created:', response.session.id);

      return {
        session: response.session,
        messages: [],
        isNew: true,
      };
    } catch (error: any) {
      console.error('❌ Failed to load or create session:', error);
      throw new Error('Failed to start conversation');
    }
  }

  /**
   * Générer un message de bienvenue
   */
  async generateWelcomeMessage(
    coachId: string,
    coachName: string
  ): Promise<string> {
    try {
      console.log('👋 Generating welcome message for:', coachName);

      const welcomePrompt = `You are a ${coachName}. Greet the user warmly and introduce yourself briefly. 
      Ask them how they're feeling and what they'd like to work on today. 
      Keep it friendly, supportive, and concise (2-3 sentences maximum).`;

      const welcomeMessage = await openRouterService.chat(
        [
          {
            role: 'user',
            content: welcomePrompt,
          },
        ],
        coachId
      );

      console.log('✅ Welcome message generated');

      return welcomeMessage;
    } catch (error) {
      console.error('❌ Failed to generate welcome message:', error);

      // Fallback messages
      const fallbacks: Record<string, string> = {
        sleep: "Hello! I'm your Sleep Coach. I'm here to help you improve your sleep quality and establish better rest habits. How are you feeling today? What would you like to work on?",
        stress: "Hi there! I'm your Stress Coach. Together, we'll explore techniques to help you manage stress and find your calm. What's been on your mind lately?",
        mood: "Welcome! I'm your Mood Coach, here to support your emotional wellness journey. How are you feeling today?",
        activity: "Hey! I'm your Fitness Coach, excited to help you build sustainable, healthy movement habits. What are your wellness goals?",
      };

      return (
        fallbacks[coachId] ||
        "Hello! I'm here to support your wellness journey. How can I help you today?"
      );
    }
  }

  /**
   * Générer une réponse IA basée sur l'historique
   */
  async generateAIResponse(
    coachId: string,
    userMessage: string,
    conversationHistory: CoachingMessage[]
  ): Promise<string> {
    try {
      console.log('🤖 Generating AI response...');

      // Construire l'historique de conversation
      const messages = openRouterService.buildConversationHistory(
        conversationHistory.map((m) => ({
          sender: m.sender,
          message: m.message,
        }))
      );

      // Ajouter le nouveau message utilisateur
      messages.push({
        role: 'user',
        content: userMessage,
      });

      // Obtenir la réponse de l'IA
      const aiResponse = await openRouterService.chat(messages, coachId);

      console.log('✅ AI response generated');

      return aiResponse;
    } catch (error: any) {
      console.error('❌ Failed to generate AI response:', error);
      throw new Error('Failed to get AI response');
    }
  }

  /**
   * Envoyer un message et obtenir la réponse IA (Version complète avec sauvegarde DB)
   */
  async sendMessage(
    sessionId: number,
    coachId: string,
    userMessage: string,
    conversationHistory: CoachingMessage[]
  ): Promise<{
    userMessage: CoachingMessage;
    aiMessage: CoachingMessage;
  }> {
    try {
      console.log('💾 Sending message with full DB save...');

      // 1. Sauvegarder le message utilisateur dans la DB
      const savedUserMessage = await this.saveUserMessage(sessionId, userMessage);

      // 2. Générer la réponse IA
      const aiResponse = await this.generateAIResponse(
        coachId,
        userMessage,
        conversationHistory
      );

      // 3. Sauvegarder la réponse IA
      const aiMessage = await this.saveAIMessage(sessionId, aiResponse);

      console.log('✅ Message exchange complete');

      return {
        userMessage: savedUserMessage,
        aiMessage: aiMessage,
      };
    } catch (error: any) {
      console.error('❌ Failed to send message:', error);
      throw new Error(error.message || 'Failed to send message');
    }
  }

  /**
   * Obtenir des suggestions d'actions (wrapper pour compatibilité)
   */
  async getSuggestedActions(coachId: string, lastMessage: string): Promise<string[]> {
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
   * Obtenir une session (wrapper pour compatibilité avec useChat)
   */
  async getSession(sessionId: number): Promise<CoachingSession> {
    const { session } = await this.loadSession(sessionId);
    return session;
  }

  /**
   * Marquer une session comme complétée
   */
  async completeSession(sessionId: number): Promise<void> {
    try {
      console.log('🏁 Completing session:', sessionId);
      await coachingAPI.completeSession(sessionId);
      console.log('✅ Session completed');
    } catch (error) {
      console.error('❌ Failed to complete session:', error);
      throw error;
    }
  }

  /**
   * Obtenir le nombre total de messages dans une session
   */
  getMessageCount(messages: CoachingMessage[]): number {
    return messages.length;
  }

  /**
   * Obtenir le dernier message d'une session
   */
  getLastMessage(messages: CoachingMessage[]): CoachingMessage | null {
    if (messages.length === 0) return null;
    return messages[messages.length - 1];
  }

  /**
   * Vérifier si la session a des messages
   */
  hasMessages(messages: CoachingMessage[]): boolean {
    return messages.length > 0;
  }
}

// Export singleton instance
export const chatHistoryService = new ChatHistoryService();