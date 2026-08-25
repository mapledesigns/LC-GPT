import { AIProvider, GenerationOptions } from './interfaces';
import { ChatMessage, PracticeQuestion, AnswerEvaluation, LevelCode, FileAttachment } from '../types';
import { getModeSystemPrompt } from './prompts';

export class CloudflareWorkersAIProvider implements AIProvider {
  readonly name = 'Cloudflare Workers AI';
  readonly type = 'cloudflare' as const;
  private accountId: string;
  private apiToken: string;
  private model: string;

  constructor(
    accountId: string = process.env.CLOUDFLARE_ACCOUNT_ID || '',
    apiToken: string = process.env.CLOUDFLARE_API_TOKEN || '',
    model: string = process.env.WORKERS_AI_MODEL || '@cf/meta/llama-3.1-8b-instruct'
  ) {
    this.accountId = accountId;
    this.apiToken = apiToken;
    this.model = model;
  }

  async testConnection(): Promise<{ ok: boolean; model: string; message: string; latencyMs: number }> {
    const start = Date.now();
    if (!this.accountId || !this.apiToken) {
      return {
        ok: false,
        model: this.model,
        message: 'Cloudflare credentials missing (CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN)',
        latencyMs: 0
      };
    }

    try {
      const url = `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/run/${this.model}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'Say "Leaving Cert GPT Ready" in 4 words.' }],
          max_tokens: 20
        })
      });

      const latencyMs = Date.now() - start;
      if (res.ok) {
        return { ok: true, model: this.model, message: 'Connected to Cloudflare Workers AI successfully', latencyMs };
      } else {
        const err = await res.text();
        return { ok: false, model: this.model, message: `Cloudflare API error: ${res.status} ${err}`, latencyMs };
      }
    } catch (e: any) {
      return {
        ok: false,
        model: this.model,
        message: `Connection failed: ${e?.message || String(e)}`,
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

    if (!this.accountId || !this.apiToken) {
      throw new Error('Cloudflare Workers AI credentials are not configured. Please supply CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN or switch to Ollama / Gemini.');
    }

    const url = `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/run/${this.model}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: formattedMessages,
        max_tokens: options?.maxTokens || 1000,
        temperature: options?.temperature || 0.6
      })
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Workers AI returned status ${res.status}: ${err}`);
    }

    const data = await res.json();
    const text = data?.result?.response || data?.response || 'No response received from Workers AI.';
    return { text };
  }

  async generatePracticeQuestion(
    topic: string,
    level: LevelCode
  ): Promise<PracticeQuestion> {
    const prompt = `Generate an authentic Irish Leaving Certificate ${level === 'HL' ? 'Higher Level' : 'Ordinary Level'} Mathematics exam question on the topic "${topic}".
Return ONLY a valid JSON object matching this schema:
{
  "text": "The exact question text with KaTeX formulas like $x^2$",
  "marks": 10,
  "hints": ["Hint 1", "Hint 2"],
  "secFormulaPage": 25,
  "stepByStepSolution": "Complete solution in Markdown with $$...$$ formulas",
  "markingSchemeBreakdown": [
    {"step": "Initial formula substitution", "marks": 4, "description": "Partial Credit"},
    {"step": "Algebraic simplification", "marks": 4, "description": "Substantial Credit"},
    {"step": "Final numerical solution", "marks": 2, "description": "Full Credit"}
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
        id: `cf-${Date.now()}`,
        topicId: topic.toLowerCase().replace(/\s+/g, '-'),
        topicTitle: topic,
        level,
        paper: 'Paper 1',
        ...parsed
      };
    } catch {
      return {
        id: `cf-${Date.now()}`,
        topicId: topic.toLowerCase().replace(/\s+/g, '-'),
        topicTitle: topic,
        level,
        text: res.text,
        marks: 10,
        hints: ['Review your Formulae and Tables booklet'],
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

Provide an SEC breakdown with:
1. Is it fully correct? (true/false)
2. Score awarded (e.g. 7 out of 10)
3. Summary of performance
4. Strengths
5. Specific errors or missing steps
6. Step-by-step correct solution in LaTeX

Format as a JSON object:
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
        strengths: ['Attempt made standard substitution'],
        errorsIdentified: ['See detailed notes in summary'],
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
