import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Sparkles, 
  AlertCircle, 
  FileText, 
  ArrowRight, 
  ShieldAlert,
  Paperclip,
  Upload,
  Camera
} from 'lucide-react';
import { LevelCode, FileAttachment } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { FileUploadZone } from './FileUploadZone';
import { AttachmentViewer } from './AttachmentViewer';
import { SpeechDictationButton, VoiceReadAloudButton } from './VoiceControls';

interface CheckAnswerViewProps {
  currentLevel: LevelCode;
  onOpenFormulas: () => void;
}

export const CheckAnswerView: React.FC<CheckAnswerViewProps> = ({
  currentLevel,
  onOpenFormulas
}) => {
  const [questionText, setQuestionText] = useState(
    'Find the derivative of f(x) = (3x^2 - 5x + 2)^4 with respect to x.'
  );
  const [studentAttempt, setStudentAttempt] = useState(
    'f\'(x) = 4(3x^2 - 5x + 2)^3\nDid I forget anything?'
  );
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [topicName, setTopicName] = useState('Differentiation: Chain Rule');
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleEvaluate = async () => {
    if (!questionText.trim() && attachments.length === 0) return;
    setEvaluating(true);
    setResult(null);

    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: questionText || 'Please evaluate the mathematical problem in the attached document/image',
          studentWorking: studentAttempt,
          topic: topicName,
          level: currentLevel,
          attachments
        })
      });
      const data = await res.json();
      setResult(data.evaluation);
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
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-800/50">
            SEC Marking Scheme Evaluator
          </span>
          <span className="text-xs text-slate-400 font-mono">
            {currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'}
          </span>
        </div>
        <h2 className="text-base sm:text-lg font-bold text-slate-100">
          Check My Working & Catch Errors
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          Type, speak, or upload photos / PDFs of your handwritten copybook or past exam paper. The AI tutor evaluates your working using authentic SEC marking criteria (Partial Credit, Substantial Credit, Full Credit) and pinpoints sign errors, missed chain rules, or incorrect formulas.
        </p>
      </div>

      {/* Multimodal Upload Area */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Upload Handwritten Workings / SEC Exam Paper (Images or PDF)
            </h3>
          </div>
          {attachments.length > 0 && (
            <button
              onClick={() => setAttachments([])}
              className="text-xs text-rose-400 hover:text-rose-300"
            >
              Remove All
            </button>
          )}
        </div>

        <FileUploadZone
          onFilesSelected={handleFilesSelected}
          label="Snap a photo of your copybook or upload a Leaving Cert PDF"
        />

        {attachments.length > 0 && (
          <div className="pt-2">
            <AttachmentViewer
              attachments={attachments}
              onRemove={handleRemoveAttachment}
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Question Statement Input */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-200 block">
              1. Leaving Certificate Question Statement:
            </label>
            <SpeechDictationButton
              onTranscript={(text) => setQuestionText(prev => (prev ? `${prev} ${text}` : text))}
            />
          </div>
          <textarea
            rows={4}
            value={questionText}
            onChange={e => setQuestionText(e.target.value)}
            placeholder="e.g. Differentiate f(x) = (2x + 1)/(x - 3)... or leave blank if uploaded in image"
            className="w-full p-2.5 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60"
          />
        </div>

        {/* Student Working Input */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-200 block">
              2. Your Attempt / Steps:
            </label>
            <SpeechDictationButton
              onTranscript={(text) => setStudentAttempt(prev => (prev ? `${prev} ${text}` : text))}
            />
          </div>
          <textarea
            rows={4}
            value={studentAttempt}
            onChange={e => setStudentAttempt(e.target.value)}
            placeholder="e.g. u = 2x+1, v = x-3, du/dx = 2... or describe your attached photo"
            className="w-full p-2.5 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={onOpenFormulas}
          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1.5 underline"
        >
          <FileText className="w-3.5 h-3.5" />
          Check SEC Formulae and Tables
        </button>

        <button
          onClick={handleEvaluate}
          disabled={evaluating || (!questionText.trim() && attachments.length === 0)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition-colors shadow-md disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          <span>{evaluating ? 'Analyzing Working & Images...' : 'Evaluate My Answer (SEC Scheme)'}</span>
        </button>
      </div>

      {/* Result Section */}
      {result && (
        <div className="p-5 sm:p-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-emerald-900/60">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-slate-100 text-base">
                Examiner's Assessment
              </h3>
            </div>
            
            <div className="flex items-center gap-2">
              <VoiceReadAloudButton 
                textToRead={`${result.summary}. Step by step solution: ${result.stepByStepCorrection}`} 
                label="Listen to Assessment" 
              />
              <div className="px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-700/60 text-emerald-300 font-mono text-xs font-bold">
                Awarded: {result.scoreAwarded} / {result.totalMarks || 10} Marks ({result.secMarkingCriteria})
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {result.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {result.strengths?.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-xs font-semibold text-emerald-400 mb-1.5">
                  ✓ What You Did Correctly:
                </div>
                <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                  {result.strengths.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.errorsIdentified?.length > 0 && (
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="text-xs font-semibold text-amber-400 mb-1.5">
                  ⚠ Errors / Missing Steps Identified:
                </div>
                <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                  {result.errorsIdentified.map((e: string, i: number) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <span>Full Model Solution with SEC Working:</span>
              </div>
              <VoiceReadAloudButton
                textToRead={result.stepByStepCorrection}
                label="Read Solution"
              />
            </div>
            <MathMarkdown content={result.stepByStepCorrection} />
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Next practice recommendation:</span>
            <span className="font-medium text-emerald-400">{result.nextPracticeSuggestion}</span>
          </div>
        </div>
      )}
    </div>
  );
};

