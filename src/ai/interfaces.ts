import { ChatMessage, PracticeQuestion, AnswerEvaluation, TutorMode, LevelCode, Citation, FileAttachment } from '../types';

export interface GenerationOptions {
  mode?: TutorMode;
  subject?: string;
  level?: LevelCode;
  topicTitle?: string;
  strandNumber?: number;
  temperature?: number;
  maxTokens?: number;
  sources?: Citation[];
}

export interface AIProvider {
  readonly name: string;
  readonly type: 'cloudflare' | 'ollama' | 'gemini';
  
  /**
   * Generates a tutor response to a conversation
   */
  generateResponse(
    messages: ChatMessage[],
    options?: GenerationOptions
  ): Promise<{ text: string; sources?: Citation[] }>;

  /**
   * Generates a structured Leaving Certificate practice question for a topic
   */
  generatePracticeQuestion(
    topic: string,
    level: LevelCode,
    difficulty?: 'standard' | 'challenging'
  ): Promise<PracticeQuestion>;

  /**
   * Evaluates student mathematical or conceptual working using SEC marking style
   */
  evaluateAnswer(
    question: string,
    studentWorking: string,
    topic: string,
    level: LevelCode,
    attachments?: FileAttachment[]
  ): Promise<AnswerEvaluation>;

  /**
   * Classifies a free-form question into subject, level, and topic
   */
  classifyQuestion(
    text: string
  ): Promise<{ subject: string; level: LevelCode; topic: string }>;

  /**
   * Healthcheck / connection test
   */
  testConnection(): Promise<{ ok: boolean; model: string; message: string; latencyMs: number }>;
}
