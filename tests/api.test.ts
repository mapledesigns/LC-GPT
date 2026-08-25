import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:3000';

describe('Leaving Cert GPT - API Endpoints Integration Test 🚀', () => {
  it('GET /api/health returns healthy status', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.ok(data.project.includes('Leaving Cert GPT'));
  });

  it('GET /api/curriculum returns subjects and sample questions', async () => {
    const res = await fetch(`${BASE_URL}/api/curriculum`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.subjects));
    assert.ok(data.subjects.length > 0);
    const maths = data.subjects.find((s: any) => s.code === 'MATHS');
    assert.ok(maths);
    assert.equal(maths.strands.length, 5);
    assert.ok(Array.isArray(data.sampleQuestions));
  });

  it('GET /api/provider-status returns active provider details', async () => {
    const res = await fetch(`${BASE_URL}/api/provider-status`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.activeProvider);
    assert.ok(data.connection);
    assert.equal(typeof data.dailyRequestsLimit, 'number');
  });

  it('POST /api/set-provider switches provider', async () => {
    const res = await fetch(`${BASE_URL}/api/set-provider`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'gemini' })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.activeProvider, 'gemini');
  });

  it('POST /api/practice generates or retrieves practice question', async () => {
    const res = await fetch(`${BASE_URL}/api/practice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topicTitle: 'Differentiation: Rules & First Principles',
        level: 'HL'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.question);
    assert.ok(data.question.text);
    assert.ok(data.question.marks > 0);
    assert.ok(data.source);
  });

  it('POST /api/evaluate evaluates student response', async () => {
    const res = await fetch(`${BASE_URL}/api/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: 'Differentiate $f(x) = \\frac{x^2 - 4}{3x^2 + 1}$ using the quotient rule.',
        studentWorking: "f'(x) = ((3x^2+1)(2x) - (x^2-4)(6x)) / (3x^2+1)^2\n= (6x^3 + 2x - 6x^3 + 24x) / (3x^2+1)^2\n= 26x / (3x^2+1)^2",
        topic: 'Differentiation',
        level: 'HL'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.evaluation);
    assert.ok(typeof data.evaluation === 'object');
    assert.ok(typeof data.evaluation.scoreAwarded === 'number');
    assert.ok(data.provider);
  });

  it('POST /api/chat responds to student query', async () => {
    const res = await fetch(`${BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            id: 'test-1',
            role: 'user',
            content: 'Explain the quotient rule for Leaving Cert Higher Level Maths.'
          }
        ],
        mode: 'tutor',
        level: 'HL',
        topicTitle: 'Differentiation'
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.text);
    assert.ok(typeof data.text === 'string');
    assert.ok(data.provider);
  });
});

