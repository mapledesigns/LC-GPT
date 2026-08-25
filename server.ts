import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { getAIProvider, getRuntimeProvider, setRuntimeProvider } from './src/ai/factory';
import { SUBJECTS, SAMPLE_PRACTICE_QUESTIONS } from './src/data/curriculum';
import { AIProviderType, ChatMessage, LevelCode, TutorMode } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

// Simple daily request counter for demo / rate tracking
let dailyRequestsCount = 0;
const DAILY_LIMIT = parseInt(process.env.DAILY_AI_REQUEST_LIMIT || '25', 10);

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    project: 'Leaving Cert GPT 🇮🇪'
  });
});

app.get('/api/curriculum', (req, res) => {
  res.json({
    subjects: SUBJECTS,
    sampleQuestions: SAMPLE_PRACTICE_QUESTIONS
  });
});

app.get('/api/provider-status', async (req, res) => {
  const activeType = getRuntimeProvider();
  const provider = getAIProvider(activeType);
  
  let connectionTest = { ok: false, model: 'unknown', message: 'Not tested', latencyMs: 0 };
  try {
    connectionTest = await provider.testConnection();
  } catch (e: any) {
    connectionTest = {
      ok: false,
      model: 'unknown',
      message: e?.message || 'Connection error',
      latencyMs: 0
    };
  }

  res.json({
    activeProvider: activeType,
    providerName: provider.name,
    connection: connectionTest,
    configuredProviders: {
      cloudflare: Boolean(process.env.CLOUDFLARE_API_TOKEN),
      ollama: true, // Local default
      gemini: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY')
    },
    dailyRequestsUsed: dailyRequestsCount,
    dailyRequestsLimit: DAILY_LIMIT
  });
});

app.post('/api/set-provider', (req, res) => {
  const { provider } = req.body as { provider: AIProviderType };
  if (['cloudflare', 'ollama', 'gemini'].includes(provider)) {
    setRuntimeProvider(provider);
    return res.json({ success: true, activeProvider: provider });
  }
  return res.status(400).json({ error: 'Invalid provider type. Choose cloudflare, ollama, or gemini.' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, mode = 'tutor', level = 'HL', topicTitle, providerOverride } = req.body as {
      messages: ChatMessage[];
      mode?: TutorMode;
      level?: LevelCode;
      topicTitle?: string;
      providerOverride?: AIProviderType;
    };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    dailyRequestsCount++;
    const provider = getAIProvider(providerOverride);
    
    const result = await provider.generateResponse(messages, {
      mode,
      level,
      topicTitle
    });

    res.json({
      text: result.text,
      sources: result.sources || [],
      provider: provider.name,
      dailyRequestsUsed: dailyRequestsCount,
      dailyRequestsLimit: DAILY_LIMIT
    });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({
      error: error?.message || 'An error occurred while communicating with the AI tutor.',
      hint: 'You can check or switch your active AI Provider in Provider Settings.'
    });
  }
});

app.post('/api/practice', async (req, res) => {
  try {
    const { topicTitle = 'Differentiation: Rules & First Principles', level = 'HL' } = req.body;
    
    // Check if we have an authentic SEC sample first
    const curated = SAMPLE_PRACTICE_QUESTIONS.find(
      q => q.level === level && (q.topicTitle.toLowerCase().includes(topicTitle.toLowerCase()) || topicTitle.toLowerCase().includes(q.topicTitle.toLowerCase()))
    );

    if (curated && Math.random() > 0.5) {
      return res.json({ question: curated, source: 'SEC Official Sample Archive' });
    }

    const provider = getAIProvider();
    const generated = await provider.generatePracticeQuestion(topicTitle, level);
    res.json({ question: generated, source: `${provider.name} (Curriculum Aligned)` });
  } catch (error: any) {
    console.error('Error in /api/practice:', error);
    // Fallback to first curated question
    res.json({
      question: SAMPLE_PRACTICE_QUESTIONS[0],
      source: 'SEC Sample Archive (Offline Fallback)'
    });
  }
});

app.post('/api/evaluate', async (req, res) => {
  try {
    const { question, studentWorking, topic = 'Mathematics', level = 'HL', attachments } = req.body;
    if (!question || (!studentWorking && (!attachments || attachments.length === 0))) {
      return res.status(400).json({ error: 'Question and either student working text or attachments are required' });
    }

    const provider = getAIProvider();
    const evaluation = await provider.evaluateAnswer(question, studentWorking || '(Handwritten working provided in attachment)', topic, level, attachments);
    res.json({ evaluation, provider: provider.name });
  } catch (error: any) {
    console.error('Error in /api/evaluate:', error);
    res.status(500).json({
      error: error?.message || 'Failed to evaluate answer.'
    });
  }
});

// Vite Middleware for Dev / Static serving for Prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🇮🇪 Leaving Cert GPT Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
