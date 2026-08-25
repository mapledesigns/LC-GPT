import React, { useState } from 'react';
import { 
  Calculator, 
  HelpCircle, 
  Eye, 
  CheckCircle2, 
  RefreshCw, 
  Award, 
  BookOpen, 
  Sparkles,
  ArrowRight,
  ChevronDown,
  Paperclip
} from 'lucide-react';
import { PracticeQuestion, LevelCode, TopicInfo, FileAttachment } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { ExamTimer } from './ExamTimer';
import { FileUploadZone } from './FileUploadZone';
import { AttachmentViewer } from './AttachmentViewer';
import { SpeechDictationButton, VoiceReadAloudButton } from './VoiceControls';

interface PracticeViewProps {
  currentTopic: TopicInfo | null;
  currentLevel: LevelCode;
  onOpenFormulas: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  currentTopic,
  currentLevel,
  onOpenFormulas
}) => {
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState<PracticeQuestion | null>(null);
  const [revealedHints, setRevealedHints] = useState<number[]>([]);
  const [showSolution, setShowSolution] = useState(false);
  const [studentWorking, setStudentWorking] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<any>(null);

  const fetchQuestion = async () => {
    setLoading(true);
    setRevealedHints([]);
    setShowSolution(false);
    setStudentWorking('');
    setAttachments([]);
    setEvaluationResult(null);

    try {
      const res = await fetch('/api/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: currentTopic?.title || 'Differentiation: Rules & First Principles',
          level: currentLevel
        })
      });
      const data = await res.json();
      setQuestion(data.question);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchQuestion();
  }, [currentTopic?.id, currentLevel]);

  const toggleHint = (index: number) => {
    setRevealedHints(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const evaluateWorking = async () => {
    if ((!studentWorking.trim() && attachments.length === 0) || !question) return;
    setEvaluating(true);
    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.text,
          studentWorking: studentWorking || '(Handwritten attempt attached)',
          topic: currentTopic?.title || question.topicTitle,
          level: currentLevel,
          attachments
        })
      });
      const data = await res.json();
      setEvaluationResult(data.evaluation);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluating(false);
    }
  };

  const handleFilesSelected = (newFiles: FileAttachment[]) => {
    setAttachments(prev => [...prev, ...newFiles]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto p-3 sm:p-6 space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-800/50">
              {currentLevel === 'HL' ? 'Leaving Cert Higher Level' : 'Leaving Cert Ordinary Level'}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Strand {currentTopic?.strandNumber || 5}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100 mt-1">
            {currentTopic?.title || 'Differentiation & Calculus'}
          </h2>
        </div>

        <button
          onClick={fetchQuestion}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>New Question</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading Leaving Certificate Exam Question...</p>
        </div>
      ) : question ? (
        <div className="space-y-6">
          {/* Exam Countdown & Pacing Timer */}
          <ExamTimer
            questionMarks={question.marks || 10}
            initialMinutes={question.marks ? Math.max(5, question.marks) : 10}
          />

          {/* Question Card */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800 bg-slate-900/80 shadow-md space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800/40">
                  <Calculator className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-slate-200">
                  {question.year ? `${question.year} ${question.paper} ${question.questionNumber}` : 'SEC Authentic Exam Simulation'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <VoiceReadAloudButton textToRead={question.text} label="Listen" />
                <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 border border-amber-800/40">
                  [{question.marks || 10} Marks]
                </span>
              </div>
            </div>

            <div className="text-slate-100 text-sm sm:text-base py-2">
              <MathMarkdown content={question.text} />
            </div>

            {/* Formula booklet link */}
            {question.secFormulaPage && (
              <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60">
                <span className="flex items-center gap-1.5 text-amber-300/90 font-mono">
                  <BookOpen className="w-3.5 h-3.5" />
                  Formulae & Tables Booklet p. {question.secFormulaPage}
                </span>
                <button
                  onClick={onOpenFormulas}
                  className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium"
                >
                  View Tables Booklet
                </button>
              </div>
            )}
          </div>

          {/* Socratic Hints Section */}
          {question.hints && question.hints.length > 0 && (
            <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/40 space-y-2">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>Socratic Hints (Stuck? Reveal one step at a time)</span>
              </div>

              <div className="space-y-1.5 pt-1">
                {question.hints.map((hint, idx) => {
                  const isRevealed = revealedHints.includes(idx);
                  return (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 overflow-hidden text-xs"
                    >
                      <button
                        onClick={() => toggleHint(idx)}
                        className="w-full px-3 py-2 text-left flex items-center justify-between text-slate-300 hover:bg-slate-800/40"
                      >
                        <span className="font-medium">Hint {idx + 1}</span>
                        <span className="text-[10px] text-emerald-400 font-mono">
                          {isRevealed ? 'Hide' : 'Reveal'}
                        </span>
                      </button>
                      {isRevealed && (
                        <div className="px-3 py-2 bg-emerald-950/20 border-t border-slate-800 text-slate-200 flex items-center justify-between">
                          <MathMarkdown content={hint} />
                          <VoiceReadAloudButton textToRead={hint} label="Listen" className="shrink-0 ml-2" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Student Working Scratchpad & Uploads */}
          <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Your Step-by-Step Working & Answer:</span>
              </label>
              
              <div className="flex items-center gap-2">
                <SpeechDictationButton
                  onTranscript={(text) => setStudentWorking(prev => (prev ? `${prev} ${text}` : text))}
                />
                <span className="text-[10px] text-slate-400">
                  Type, dictate, or upload
                </span>
              </div>
            </div>

            <textarea
              rows={4}
              value={studentWorking}
              onChange={e => setStudentWorking(e.target.value)}
              placeholder="e.g. Let u = 3x^2 - 5x + 2... du/dx = 6x - 5... f'(x) = 4(3x^2-5x+2)^3 * (6x-5)"
              className="w-full p-3 text-xs sm:text-sm font-mono bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 transition-colors"
            />

            {/* Quick Upload for handwritten draft */}
            <div className="pt-1">
              <FileUploadZone
                compact
                onFilesSelected={handleFilesSelected}
              />
            </div>

            {attachments.length > 0 && (
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <div className="text-[11px] font-semibold text-emerald-400 mb-1 flex items-center gap-1">
                  <Paperclip className="w-3.5 h-3.5" /> Attached Working ({attachments.length}):
                </div>
                <AttachmentViewer
                  attachments={attachments}
                  onRemove={handleRemoveAttachment}
                />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                onClick={() => setShowSolution(!showSolution)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 transition-colors border border-slate-700"
              >
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span>{showSolution ? 'Hide Official Solution' : 'Reveal Full SEC Marking Scheme'}</span>
              </button>

              <button
                onClick={evaluateWorking}
                disabled={(!studentWorking.trim() && attachments.length === 0) || evaluating}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{evaluating ? 'Evaluating...' : 'Check My Working (SEC Mark)'}</span>
              </button>
            </div>
          </div>

          {/* AI SEC Evaluation Feedback */}
          {evaluationResult && (
            <div className="p-5 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-900/60">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-slate-100 text-sm sm:text-base">
                    SEC Marking Evaluation
                  </h3>
                </div>
                
                <div className="flex items-center gap-2">
                  <VoiceReadAloudButton 
                    textToRead={`${evaluationResult.summary}. ${evaluationResult.stepByStepCorrection}`} 
                    label="Listen" 
                  />
                  <div className="px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-700/60 text-emerald-300 font-mono text-xs font-bold">
                    Score: {evaluationResult.scoreAwarded} / {evaluationResult.totalMarks || question.marks} Marks ({evaluationResult.secMarkingCriteria})
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {evaluationResult.summary}
              </p>

              {evaluationResult.strengths?.length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-emerald-400">Strengths:</div>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-0.5">
                    {evaluationResult.strengths.map((s: string, i: number) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {evaluationResult.errorsIdentified?.length > 0 && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-amber-400">Points for Improvement:</div>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-0.5">
                    {evaluationResult.errorsIdentified.map((e: string, i: number) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-slate-200">Examiner's Step-by-Step Model Answer:</div>
                  <VoiceReadAloudButton textToRead={evaluationResult.stepByStepCorrection} label="Read Answer" />
                </div>
                <MathMarkdown content={evaluationResult.stepByStepCorrection} />
              </div>
            </div>
          )}

          {/* Full SEC Solution Card */}
          {showSolution && (
            <div className="p-5 sm:p-6 rounded-2xl border border-amber-500/40 bg-amber-950/10 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-amber-900/40">
                <h3 className="font-bold text-amber-300 text-sm sm:text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Official Step-by-Step Model Solution
                </h3>
                <div className="flex items-center gap-2">
                  <VoiceReadAloudButton textToRead={question.stepByStepSolution} label="Listen to Solution" />
                  <span className="text-xs font-mono text-amber-400">Full Credit Criteria</span>
                </div>
              </div>

              <div className="space-y-3">
                <MathMarkdown content={question.stepByStepSolution} />
              </div>

              {question.markingSchemeBreakdown && question.markingSchemeBreakdown.length > 0 && (
                <div className="pt-3 border-t border-amber-900/40">
                  <div className="text-xs font-semibold text-amber-300 mb-2">
                    SEC Marking Scheme Breakdown:
                  </div>
                  <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg overflow-hidden text-xs">
                    {question.markingSchemeBreakdown.map((item, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-950/60 flex items-center justify-between gap-2">
                        <span className="text-slate-300">{item.step}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-slate-400">{item.description}</span>
                          <span className="font-mono font-bold text-amber-300 px-1.5 py-0.5 rounded bg-amber-950 border border-amber-800/40">
                            +{item.marks}m
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

