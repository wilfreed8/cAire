/**
 * useChat Hook
 * Gère l'état et la logique du chat avec l'IA
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import type { CoachingSession, CoachingMessage } from '../types/api';
import { coachingService } from '../service/coachinService';

interface UseChatOptions {
  coachId: string;
  sessionId?: number;
  onError?: (error: Error) => void;
}

interface UseChatReturn {
  // État
  session: CoachingSession | null;
  messages: CoachingMessage[];
  isLoading: boolean;
  isSending: boolean;
  isTyping: boolean;
  error: Error | null;
  suggestedActions: string[];

  // Actions
  sendMessage: (message: string) => Promise<void>;
  initializeSession: () => Promise<void>;
  loadSession: (sessionId: number) => Promise<void>;
  completeSession: () => Promise<void>;
  retry: () => Promise<void>;
  clearError: () => void;
}

export function useChat({
  coachId,
  sessionId,
  onError,
}: UseChatOptions): UseChatReturn {
  // ========== STATE ==========
  const [session, setSession] = useState<CoachingSession | null>(null);
  const [messages, setMessages] = useState<CoachingMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [suggestedActions, setSuggestedActions] = useState<string[]>([]);

  // Refs pour éviter les appels multiples
  const initializingRef = useRef(false);
  const lastMessageRef = useRef<string>('');

  // ========== INITIALIZE SESSION ==========
  const initializeSession = useCallback(async () => {
    if (initializingRef.current) {
      console.log('⏭️ Already initializing, skipping...');
      return;
    }

    initializingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      console.log('🚀 Initializing new session for coach:', coachId);

      // Créer une nouvelle session
      const newSession = await coachingService.createSession(
        coachId,
        "Hello, I'd like to start a coaching session."
      );

      setSession(newSession);

      // Charger les messages (si déjà présents depuis le backend)
      if (newSession.messages && newSession.messages.length > 0) {
        setMessages(newSession.messages);
        
        // Générer des suggestions basées sur le dernier message
        const lastMsg = newSession.messages[newSession.messages.length - 1];
        if (lastMsg.sender === 'ai') {
          const suggestions = await coachingService.getSuggestedActions(
            coachId,
            lastMsg.message
          );
          setSuggestedActions(suggestions);
        }
      } else {
        // Générer un message de bienvenue si pas de messages
        setIsTyping(true);
        
        const welcomeMsg = await coachingService.generateWelcomeMessage(coachId);
        
        // Simuler un délai de frappe pour un effet plus naturel
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        const welcomeMessage: CoachingMessage = {
          id: Date.now(),
          coaching_session_id: newSession.id,
          sender: 'ai',
          message: welcomeMsg,
          suggested_actions: [],
          resources: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        setMessages([welcomeMessage]);
        setIsTyping(false);

        // Générer des suggestions
        const suggestions = await coachingService.getSuggestedActions(
          coachId,
          welcomeMsg
        );
        setSuggestedActions(suggestions);
      }

      console.log('✅ Session initialized successfully');
    } catch (err: any) {
      console.error('❌ Failed to initialize session:', err);
      const error = new Error(err.message || 'Failed to start coaching session');
      setError(error);
      onError?.(error);
    } finally {
      setIsLoading(false);
      initializingRef.current = false;
    }
  }, [coachId, onError]);

  // ========== LOAD EXISTING SESSION ==========
  const loadSession = useCallback(
    async (sessionId: number) => {
      setIsLoading(true);
      setError(null);

      try {
        console.log('📥 Loading session:', sessionId);

        const loadedSession = await coachingService.getSession(sessionId);
        setSession(loadedSession);

        if (loadedSession.messages) {
          setMessages(loadedSession.messages);

          // Générer des suggestions basées sur le dernier message
          const lastMsg = loadedSession.messages[loadedSession.messages.length - 1];
          if (lastMsg && lastMsg.sender === 'ai') {
            const suggestions = await coachingService.getSuggestedActions(
              coachId,
              lastMsg.message
            );
            setSuggestedActions(suggestions);
          }
        }

        console.log('✅ Session loaded successfully');
      } catch (err: any) {
        console.error('❌ Failed to load session:', err);
        const error = new Error(err.message || 'Failed to load session');
        setError(error);
        onError?.(error);
      } finally {
        setIsLoading(false);
      }
    },
    [coachId, onError]
  );

  // ========== SEND MESSAGE ==========
  const sendMessage = useCallback(
    async (message: string) => {
      if (!session) {
        console.error('❌ No active session');
        return;
      }

      if (!message.trim()) {
        console.log('⏭️ Empty message, skipping');
        return;
      }

      if (isSending) {
        console.log('⏭️ Already sending a message, skipping');
        return;
      }

      setIsSending(true);
      setError(null);
      lastMessageRef.current = message;

      try {
        console.log('💬 Sending message:', message);

        // Ajouter immédiatement le message utilisateur à l'UI
        const tempUserMessage: CoachingMessage = {
          id: Date.now(),
          coaching_session_id: session.id,
          sender: 'user',
          message: message.trim(),
          suggested_actions: [],
          resources: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, tempUserMessage]);

        // Afficher l'indicateur de frappe
        setIsTyping(true);

        // Envoyer au service
        const response = await coachingService.sendMessage(
          session.id,
          coachId,
          message.trim(),
          messages
        );

        console.log('✅ Response received');

        // Mettre à jour avec les vrais messages du backend
        setMessages((prev) => {
          // Retirer le message temporaire et ajouter les vrais
          const withoutTemp = prev.filter((m) => m.id !== tempUserMessage.id);
          return [...withoutTemp, response.userMessage, response.aiMessage];
        });

        setIsTyping(false);

        // Générer de nouvelles suggestions
        const suggestions = await coachingService.getSuggestedActions(
          coachId,
          response.aiMessage.message
        );
        setSuggestedActions(suggestions);
      } catch (err: any) {
        console.error('❌ Failed to send message:', err);
        
        // Retirer le message temporaire en cas d'erreur
        setMessages((prev) => prev.filter((m) => m.message !== message.trim()));
        
        setIsTyping(false);
        const error = new Error(err.message || 'Failed to send message');
        setError(error);
        onError?.(error);
      } finally {
        setIsSending(false);
      }
    },
    [session, coachId, messages, isSending, onError]
  );

  // ========== COMPLETE SESSION ==========
  const completeSession = useCallback(async () => {
    if (!session) return;

    try {
      await coachingService.completeSession(session.id);
      
      // Mettre à jour l'état local
      setSession((prev) =>
        prev ? { ...prev, status: 'completed', ended_at: new Date().toISOString() } : null
      );

      console.log('✅ Session completed');
    } catch (err: any) {
      console.error('❌ Failed to complete session:', err);
      const error = new Error(err.message || 'Failed to complete session');
      setError(error);
      onError?.(error);
    }
  }, [session, onError]);

  // ========== RETRY ==========
  const retry = useCallback(async () => {
    if (lastMessageRef.current) {
      await sendMessage(lastMessageRef.current);
    }
  }, [sendMessage]);

  // ========== CLEAR ERROR ==========
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // ========== INITIALIZE ON MOUNT ==========
  useEffect(() => {
    if (sessionId) {
      // Charger une session existante
      loadSession(sessionId);
    } else {
      // Créer une nouvelle session
      initializeSession();
    }
  }, [sessionId]); // Ne pas inclure initializeSession/loadSession pour éviter les boucles

  // ========== RETURN ==========
  return {
    // État
    session,
    messages,
    isLoading,
    isSending,
    isTyping,
    error,
    suggestedActions,

    // Actions
    sendMessage,
    initializeSession,
    loadSession,
    completeSession,
    retry,
    clearError,
  };
}
