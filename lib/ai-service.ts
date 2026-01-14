// AI Service - Wrapper for Azure Databricks GPT-4.1-mini endpoint

import { tokenManager } from './token-manager';

const AI_ENDPOINT = 'https://adb-99259019946198.18.azuredatabricks.net/serving-endpoints/endpoint-bridge-unit-service-4-1/invocations';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIRequest {
  messages: AIMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface AIResponse {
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

export class AIService {
  private static instance: AIService;
  
  private constructor() {}

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  /**
   * Make a standard AI call (non-streaming)
   */
  public async call(
    prompt: string,
    systemPrompt?: string,
    options: {
      temperature?: number;
      maxTokens?: number;
      retries?: number;
    } = {}
  ): Promise<string> {
    const {
      temperature = 0.7,
      maxTokens = 2000,
      retries = 3
    } = options;

    const messages: AIMessage[] = [];
    
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt
      });
    }
    
    messages.push({
      role: 'user',
      content: prompt
    });

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const token = await tokenManager.getToken();

        const response = await fetch(AI_ENDPOINT, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messages,
            temperature,
            max_tokens: maxTokens
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          
          // If unauthorized, clear token and retry
          if (response.status === 401 && attempt < retries) {
            console.log('Token invalid, refreshing...');
            tokenManager.clearToken();
            continue;
          }
          
          throw new Error(`AI API error: ${response.status} ${errorText}`);
        }

        const data: AIResponse = await response.json();
        
        if (!data.choices || data.choices.length === 0) {
          throw new Error('No response from AI');
        }

        return data.choices[0].message.content;
      } catch (error) {
        lastError = error as Error;
        console.error(`AI call attempt ${attempt} failed:`, error);
        
        if (attempt < retries) {
          // Exponential backoff
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    throw lastError || new Error('AI call failed after retries');
  }

  /**
   * Make a streaming AI call (for chat interfaces)
   */
  public async *stream(
    prompt: string,
    systemPrompt?: string,
    options: {
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): AsyncGenerator<string> {
    const {
      temperature = 0.7,
      maxTokens = 2000
    } = options;

    const messages: AIMessage[] = [];
    
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt
      });
    }
    
    messages.push({
      role: 'user',
      content: prompt
    });

    const token = await tokenManager.getToken();

    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API error: ${response.status} ${errorText}`);
    }

    if (!response.body) {
      throw new Error('No response body for streaming');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              
              if (content) {
                yield content;
              }
            } catch (e) {
              // Skip invalid JSON
              continue;
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Call AI with conversation history
   */
  public async callWithHistory(
    messages: AIMessage[],
    options: {
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<string> {
    const {
      temperature = 0.7,
      maxTokens = 2000
    } = options;

    const token = await tokenManager.getToken();

    const response = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        temperature,
        max_tokens: maxTokens
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API error: ${response.status} ${errorText}`);
    }

    const data: AIResponse = await response.json();
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error('No response from AI');
    }

    return data.choices[0].message.content;
  }
}

export const aiService = AIService.getInstance();

