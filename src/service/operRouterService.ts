/**
 * OpenRouter API Service
 * Handles communication with OpenRouter AI API
 */

import { OPENROUTER_CONFIG, getCoachConfig } from '../config/openrouter';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
  message?: string;
}

interface OpenRouterResponse {
  id: string;
  model: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

interface StreamChunk {
  id: string;
  choices: Array<{
    delta: {
      content?: string;
    };
    finish_reason: string | null;
  }>;
}

export class OpenRouterService {
  private apiKey: string;
  private baseURL: string;

  constructor() {
    this.apiKey = OPENROUTER_CONFIG.API_KEY;
    this.baseURL = OPENROUTER_CONFIG.API_URL;

    if (!this.apiKey) {
      console.warn('⚠️ OpenRouter API key not found. Set EXPO_PUBLIC_OPENRouter_API_KEY_GPT4 in your .env file');
    }
  }

  /**
   * Send a chat completion request to OpenRouter
   */
  async chat(
    messages: Message[],
    coachId: string = 'sleep',
    stream: boolean = false
  ): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenRouter API key is not configured');
    }

    const coachConfig = getCoachConfig(coachId);

    // Prepare messages with system prompt
    const fullMessages: Message[] = [
      {
        role: 'system',
        content: coachConfig.systemPrompt,
      },
      ...messages,
    ];

    console.log('🤖 Sending request to OpenRouter...', {
      model: coachConfig.model,
      messageCount: fullMessages.length,
    });

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': 'https://your-app.com', // Optional: for rankings
          'X-Title': 'Mental Wellness App', // Optional: shows in rankings
        },
        body: JSON.stringify({
          model: coachConfig.model,
          messages: fullMessages,
          max_tokens: OPENROUTER_CONFIG.MAX_TOKENS,
          temperature: OPENROUTER_CONFIG.TEMPERATURE,
          top_p: OPENROUTER_CONFIG.TOP_P,
          stream: stream,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ OpenRouter error:', errorData);
        throw new Error(
          errorData.error?.message || `OpenRouter API error: ${response.status}`
        );
      }

      const data: OpenRouterResponse = await response.json();

      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response from AI model');
      }

      const assistantMessage = data.choices[0].message.content;

      console.log('✅ OpenRouter response received', {
        tokens: data.usage?.total_tokens,
        length: assistantMessage.length,
      });

      return assistantMessage;

    } catch (error: any) {
      console.error('❌ OpenRouter request failed:', error);
      
      if (error.message?.includes('API key')) {
        throw new Error('Invalid API key. Please check your OpenRouter configuration.');
      }
      
      if (error.message?.includes('rate limit')) {
        throw new Error('Rate limit exceeded. Please try again in a moment.');
      }
      
      throw new Error(
        error.message || 'Failed to get response from AI coach. Please try again.'
      );
    }
  }

  /**
   * Stream chat completion (for real-time responses)
   */
  async *chatStream(
    messages: Message[],
    coachId: string = 'sleep'
  ): AsyncGenerator<string, void, unknown> {
    if (!this.apiKey) {
      throw new Error('OpenRouter API key is not configured');
    }

    const coachConfig = getCoachConfig(coachId);

    const fullMessages: Message[] = [
      {
        role: 'system',
        content: coachConfig.systemPrompt,
      },
      ...messages,
    ];

    console.log('🤖 Starting OpenRouter stream...', {
      model: coachConfig.model,
    });

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'HTTP-Referer': 'https://your-app.com',
          'X-Title': 'Mental Wellness App',
        },
        body: JSON.stringify({
          model: coachConfig.model,
          messages: fullMessages,
          max_tokens: OPENROUTER_CONFIG.MAX_TOKENS,
          temperature: OPENROUTER_CONFIG.TEMPERATURE,
          top_p: OPENROUTER_CONFIG.TOP_P,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              console.log('✅ Stream completed');
              return;
            }

            try {
              const parsed: StreamChunk = JSON.parse(data);
              const content = parsed.choices[0]?.delta?.content;
              
              if (content) {
                yield content;
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }

    } catch (error: any) {
      console.error('❌ OpenRouter stream failed:', error);
      throw new Error(
        error.message || 'Failed to stream response from AI coach.'
      );
    }
  }

  /**
   * Build conversation history from messages
   */
  buildConversationHistory(
    userMessages: Array<{ sender: string; message: string }>
  ): Message[] {
    return userMessages.map((msg) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.message,
    })) as Message[];
  }

  /**
   * Generate a suggested response based on context
   */
  async generateSuggestion(
    context: string,
    coachId: string = 'sleep'
  ): Promise<string[]> {
    const messages: Message[] = [
      {
        role: 'user',
        content: `Based on this context: "${context}", suggest 3 brief follow-up questions or topics the user might want to discuss. Return only the suggestions, one per line, without numbering.`,
      },
    ];

    try {
      const response = await this.chat(messages, coachId);
      const suggestions = response
        .split('\n')
        .filter((s) => s.trim().length > 0)
        .slice(0, 3);
      
      return suggestions;
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
      return [];
    }
  }
}

// Export singleton instance
export const openRouterService = new OpenRouterService();