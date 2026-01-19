import OpenAI from 'openai';
import { Memory } from './IMemoryService.js';

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class OpenAIService {
  private openai: OpenAI;
  private model: string;
  private systemPrompt: string;

  constructor(apiKey: string, model: string = 'openai/gpt-5.2') {
    this.openai = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://github.com/your-repo', // Optional, for OpenRouter rankings
        'X-Title': 'EverMem Story Memory Demo', // Optional, for OpenRouter rankings
      }
    });
    this.model = model;
    this.systemPrompt = `You are an expert on "A Game of Thrones" (Book 1) by George R.R. Martin.
You have access to numbered excerpts from the book to answer user questions accurately.

Guidelines:
- Use the provided memory excerpts to answer questions with specific details from the text.
- When your answer is based on a specific memory, cite it using [1], [2], etc. at the end of the relevant sentence or paragraph.
- You can cite multiple sources for the same statement, e.g., [1][2].
- If information comes from your general knowledge (not found in the provided memories), you may still answer but mention that it's from general knowledge.
- Be concise and accurate.

Example format:
"Ned Stark executed the deserter before the family discovered the direwolves [1]. The pups were found near their dead mother [2]."
`;
  }

  /**
   * Stream chat completion with memories as context
   */
  async *streamChatCompletion(
    query: string,
    memories: Memory[],
    conversationHistory: Message[] = []
  ): AsyncGenerator<string, void, unknown> {
    // Build the messages array with sliding window
    const messages: Message[] = [
      { role: 'system', content: this.systemPrompt },
    ];

    // Add memories as context with citation numbers
    if (memories.length > 0) {
      const memoriesText = memories
        .map((m, index) => {
          const chapterInfo = m.metadata.chapterNumber
            ? `Chapter ${m.metadata.chapterNumber}${m.metadata.chapterName ? `: ${m.metadata.chapterName}` : ''}`
            : m.metadata.chapterName || '';
          const source = chapterInfo
            ? `${m.metadata.bookTitle} - ${chapterInfo}`
            : m.metadata.bookTitle;
          return `[${index + 1}] ${source}\n${m.content}`;
        })
        .join('\n\n');

      messages.push({
        role: 'system',
        content: `Retrieved Memories (cite using [1], [2], etc.):\n\n${memoriesText}`,
      });
    }

    // Add conversation history (sliding window - last messages that fit in ~4000 tokens)
    // Rough estimate: 1 token ≈ 4 characters
    const maxHistoryTokens = 4000;
    const maxHistoryChars = maxHistoryTokens * 4;

    let historyChars = 0;
    const recentHistory: Message[] = [];

    for (let i = conversationHistory.length - 1; i >= 0; i--) {
      const msg = conversationHistory[i];
      const msgChars = msg.content.length;

      if (historyChars + msgChars > maxHistoryChars) {
        break;
      }

      recentHistory.unshift(msg);
      historyChars += msgChars;
    }

    messages.push(...recentHistory);

    // Add current query
    messages.push({ role: 'user', content: query });

    // Stream the response
    const stream = await this.openai.chat.completions.create({
      model: this.model,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }

  /**
   * Generate follow-up questions based on the conversation
   */
  async generateFollowUps(
    query: string,
    assistantResponse: string,
    memories: Memory[]
  ): Promise<string[]> {
    try {
      const memoryContext = memories
        .slice(0, 3)
        .map(m => m.subject || m.content.slice(0, 100))
        .join('; ');

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: `You generate follow-up questions for a Q&A about "A Game of Thrones" (Book 1).
Given the user's question and the assistant's response, suggest 2-3 natural follow-up questions the user might want to ask.

Rules:
- Questions should be specific and interesting
- Questions should relate to the current topic or naturally expand on it
- Keep questions concise (under 15 words each)
- Return ONLY the questions, one per line, no numbering or bullets`
          },
          {
            role: 'user',
            content: `User asked: "${query}"

Assistant responded about: ${assistantResponse.slice(0, 500)}

Related context: ${memoryContext}

Generate 2-3 follow-up questions:`
          }
        ],
        max_tokens: 150,
      });

      const content = response.choices[0]?.message?.content || '';
      const questions = content
        .split('\n')
        .map(q => q.trim())
        .filter(q => q.length > 0 && q.endsWith('?'))
        .slice(0, 3);

      return questions;
    } catch (error) {
      console.error('Error generating follow-ups:', error);
      return [];
    }
  }

  /**
   * Check if OpenAI API is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      await this.openai.models.list();
      return true;
    } catch {
      return false;
    }
  }
}
