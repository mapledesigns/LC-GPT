import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS, SAMPLE_PRACTICE_QUESTIONS } from '../src/data/curriculum';
import { getAIProvider, getRuntimeProvider, setRuntimeProvider } from '../src/ai/factory';
import { getModeSystemPrompt } from '../src/ai/prompts';
import { CloudflareWorkersAIProvider } from '../src/ai/cloudflare-provider';
import { OllamaProvider } from '../src/ai/ollama-provider';
import { GeminiProvider } from '../src/ai/gemini-provider';

describe('Leaving Cert GPT - Unit & Integration Test Suite 🇮🇪', () => {
  
  describe('1. Curriculum & Strand Structure Integrity', () => {
    it('should have Mathematics as active subject with 5 curriculum strands', () => {
      const maths = SUBJECTS.find(s => s.code === 'MATHS');
      assert.ok(maths, 'Maths subject must exist');
      assert.equal(maths.status, 'active');
      assert.ok(maths.strands, 'Strands must be defined');
      assert.equal(maths.strands.length, 5, 'Must contain all 5 LC Mathematics strands');
    });

    it('should have key topics in all 5 strands with SEC Formulae Booklet page references', () => {
      const maths = SUBJECTS.find(s => s.code === 'MATHS')!;
      const strandNumbers = maths.strands!.map(s => s.number);
      assert.deepEqual(strandNumbers, [1, 2, 3, 4, 5]);

      const allTopics = maths.strands!.flatMap(s => s.topics);
      assert.ok(allTopics.length >= 10, 'Should have comprehensive curriculum topics');

      const calcTopic = allTopics.find(t => t.id === 'calc-diff-rules');
      assert.ok(calcTopic, 'Calculus differentiation topic must exist');
      assert.equal(calcTopic.secFormulaPage, 25, 'Differentiation must reference SEC Booklet p. 25');
      assert.ok(calcTopic.keyFormulas && calcTopic.keyFormulas.length > 0, 'Key formulas must be present');
    });

    it('should have curated sample practice questions with authentic marking schemes', () => {
      assert.ok(SAMPLE_PRACTICE_QUESTIONS.length >= 3, 'Sample questions must exist');
      SAMPLE_PRACTICE_QUESTIONS.forEach(q => {
        assert.ok(q.text, 'Question must have text');
        assert.ok(q.stepByStepSolution, 'Question must have step-by-step solution');
        assert.ok(q.marks > 0, 'Marks must be positive');
        assert.ok(q.markingSchemeBreakdown.length > 0, 'Marking scheme breakdown must exist');
        const sumMarks = q.markingSchemeBreakdown.reduce((acc, step) => acc + step.marks, 0);
        assert.equal(sumMarks, q.marks, `Marking breakdown total (${sumMarks}) must match question marks (${q.marks}) for ${q.id}`);
      });
    });
  });

  describe('2. AI Provider Abstraction Layer', () => {
    it('should support switching runtime providers (Cloudflare, Ollama, Gemini)', () => {
      setRuntimeProvider('cloudflare');
      assert.equal(getRuntimeProvider(), 'cloudflare');
      let provider = getAIProvider();
      assert.equal(provider.type, 'cloudflare');
      assert.ok(provider instanceof CloudflareWorkersAIProvider);

      setRuntimeProvider('ollama');
      assert.equal(getRuntimeProvider(), 'ollama');
      provider = getAIProvider();
      assert.equal(provider.type, 'ollama');
      assert.ok(provider instanceof OllamaProvider);

      setRuntimeProvider('gemini');
      assert.equal(getRuntimeProvider(), 'gemini');
      provider = getAIProvider();
      assert.equal(provider.type, 'gemini');
      assert.ok(provider instanceof GeminiProvider);
    });

    it('should generate appropriate SEC pedagogical system prompts for each mode', () => {
      const tutorPrompt = getModeSystemPrompt('tutor', 'HL', 'Calculus');
      assert.ok(tutorPrompt.includes('Leaving Cert GPT'), 'Prompt must identify as Leaving Cert GPT');
      assert.ok(tutorPrompt.includes('Higher Level'), 'Must be aware of level');

      const practicePrompt = getModeSystemPrompt('practice', 'OL', 'Trigonometry');
      assert.ok(practicePrompt.includes('PRACTICE COACH'));
      assert.ok(practicePrompt.includes('Ordinary Level'));

      const examPrompt = getModeSystemPrompt('exam', 'HL', 'Complex Numbers');
      assert.ok(examPrompt.includes('EXAM SIMULATION'));
      assert.ok(examPrompt.includes('Partial Credit'));

      const checkAnswerPrompt = getModeSystemPrompt('check_answer', 'HL', 'Algebra');
      assert.ok(checkAnswerPrompt.includes('CHECK MY ANSWER & SEC MARKING'));
    });
  });

  describe('3. AI Provider Connection & Fallback handling', () => {
    it('OllamaProvider should handle unreachable local endpoint gracefully', async () => {
      const ollama = new OllamaProvider('http://localhost:9999', 'non-existent-model');
      const test = await ollama.testConnection();
      assert.equal(test.ok, false);
      assert.ok(test.message.includes('Could not connect') || test.message.includes('ECONNREFUSED'));
    });

    it('CloudflareWorkersAIProvider should handle missing credentials gracefully', async () => {
      const cf = new CloudflareWorkersAIProvider('', '', '@cf/meta/llama-3.1-8b-instruct');
      const test = await cf.testConnection();
      assert.equal(test.ok, false);
      assert.ok(test.message.includes('missing'));
    });
  });
});
