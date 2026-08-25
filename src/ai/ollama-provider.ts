import { AIProvider, GenerationOptions } from './interfaces';
import { ChatMessage, PracticeQuestion, AnswerEvaluation, LevelCode, FileAttachment } from '../types';
import { getModeSystemPrompt } from './prompts';

export class OllamaProvider implements AIProvider {
  readonly name = 'Local Ollama';
  readonly type = 'ollama' as const;
  private baseUrl: string;
  private model: string;

  constructor(
    baseUrl: string = process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    model: string = process.env.OLLAMA_CHAT_MODEL || 'llama3.1:8b'
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.model = model;
  }

  async testConnection(): Promise<{ ok: boolean; model: string; message: string; latencyMs: number }> {
    const start = Date.now();
    try {
      const res = await fetch(`${this.baseUrl}/api/tags`);
      const latencyMs = Date.now() - start;
      if (res.ok) {
        const data = await res.json();
        const models = (data.models || []).map((m: any) => m.name);
        const hasModel = models.some((m: string) => m.includes(this.model) || this.model.includes(m));
        return {
          ok: true,
          model: this.model,
          message: hasModel 
            ? `Connected to Ollama on ${this.baseUrl} (${this.model} available)`
            : `Connected to Ollama (${models.length} models installed, '${this.model}' not pulled yet)`,
          latencyMs
        };
      }
      return { ok: false, model: this.model, message: `Ollama returned status ${res.status}`, latencyMs };
    } catch (e: any) {
      return {
        ok: false,
        model: this.model,
        message: `Could not connect to Ollama at ${this.baseUrl}. Ensure 'ollama serve' is running.`,
        latencyMs: Date.now() - start
      };
    }
  }

  async generateResponse(
    messages: ChatMessage[],
    options?: GenerationOptions
  ): Promise<{ text: string }> {
    const mode = options?.mode || 'tutor';
    const level = options?.level || 'HL';
    const systemPrompt = getModeSystemPrompt(mode, level, options?.topicTitle);

    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content }))
    ];

    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        messages: formattedMessages,
        stream: false,
        options: {
          temperature: options?.temperature || 0.6,
          num_predict: options?.maxTokens || 1000
        }
      })
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Ollama API error (${res.status}): ${err}. Ensure Ollama is running ('ollama run ${this.model}')`);
    }

    const data = await res.json();
    const text = data?.message?.content || 'No output from Ollama model.';
    return { text };
  }

  async generatePracticeQuestion(
    topic: string,
    level: LevelCode
  ): Promise<PracticeQuestion> {
    const prompt = `Generate an authentic Irish Leaving Certificate ${level === 'HL' ? 'Higher Level' : 'Ordinary Level'} Mathematics exam question on the topic "${topic}".
Return ONLY a valid JSON object matching this schema:
{
  "text": "Question text with LaTeX formulas",
  "marks": 10,
  "hints": ["Hint 1", "Hint 2"],
  "secFormulaPage": 25,
  "stepByStepSolution": "Complete solution in Markdown with LaTeX",
  "markingSchemeBreakdown": [
    {"step": "Initial substitution", "marks": 4, "description": "Partial Credit"},
    {"step": "Algebraic steps", "marks": 4, "description": "Substantial Credit"},
    {"step": "Final answer", "marks": 2, "description": "Full Credit"}
  ]
}`;

    const res = await this.generateResponse(
      [{ id: '1', role: 'user', content: prompt, timestamp: Date.now() }],
      { mode: 'practice', level, topicTitle: topic }
    );

    try {
      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(res.text);
      return {
        id: `ollama-${Date.now()}`,
        topicId: topic.toLowerCase().replace(/\s+/g, '-'),
        topicTitle: topic,
        level,
        paper: 'Paper 1',
        ...parsed
      };
    } catch {
      return {
        id: `ollama-${Date.now()}`,
        topicId: topic.toLowerCase().replace(/\s+/g, '-'),
        topicTitle: topic,
        level,
        text: res.text,
        marks: 10,
        hints: ['Review formulas in the booklet'],
        stepByStepSolution: res.text,
        markingSchemeBreakdown: []
      };
    }
  }

  async evaluateAnswer(
    question: string,
    studentWorking: string,
    topic: string,
    level: LevelCode,
    attachments?: FileAttachment[]
  ): Promise<AnswerEvaluation> {
    const prompt = `As an SEC Mathematics examiner, evaluate this Leaving Certificate (${level}) student's attempt.
Question:
${question}

Student Working:
${studentWorking}

Topic: ${topic}

Provide a structured JSON output:
{
  "isCorrect": boolean,
  "scoreAwarded": number,
  "totalMarks": number,
  "summary": "string",
  "strengths": ["string"],
  "errorsIdentified": ["string"],
  "secMarkingCriteria": "Partial / Substantial / Full Credit",
  "stepByStepCorrection": "string with LaTeX",
  "nextPracticeSuggestion": "string"
}`;

    const res = await this.generateResponse(
      [{ id: '1', role: 'user', content: prompt, timestamp: Date.now() }],
      { mode: 'check_answer', level, topicTitle: topic }
    );

    try {
      const jsonMatch = res.text.match(/\{[\s\S]*\}/);
      const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(res.text);
      return parsed;
    } catch {
      return {
        isCorrect: false,
        scoreAwarded: 5,
        totalMarks: 10,
        summary: res.text,
        strengths: ['Attempt was made with standard formulas'],
        errorsIdentified: ['Please check calculation steps'],
        secMarkingCriteria: 'Partial Credit',
        stepByStepCorrection: res.text,
        nextPracticeSuggestion: `Practice more ${topic} questions.`
      };
    }
  }

  async classifyQuestion(text: string): Promise<{ subject: string; level: LevelCode; topic: string }> {
    return {
      subject: 'Mathematics',
      level: text.toLowerCase().includes('ordinary') ? 'OL' : 'HL',
      topic: 'Calculus & Functions'
    };
  }
}
