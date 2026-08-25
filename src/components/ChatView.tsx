import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  BookOpen, 
  RotateCcw, 
  Copy, 
  Check, 
  Calculator, 
  HelpCircle, 
  FileText,
  AlertCircle,
  Upload,
  Camera,
  Paperclip
} from 'lucide-react';
import { ChatMessage, TopicInfo, LevelCode, TutorMode, FileAttachment } from '../types';
import { MathMarkdown } from './MathMarkdown';
import { FileUploadZone } from './FileUploadZone';
import { AttachmentViewer } from './AttachmentViewer';
import { SpeechDictationButton, VoiceReadAloudButton } from './VoiceControls';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (content: string, attachments?: FileAttachment[]) => Promise<void>;
  loading: boolean;
  currentTopic: TopicInfo | null;
  currentLevel: LevelCode;
  currentMode: TutorMode;
  onOpenFormulas: () => void;
  onClearChat: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  loading,
  currentTopic,
  currentLevel,
  currentMode,
  onOpenFormulas,
  onClearChat
}) => {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || loading) return;
    const content = input;
    const currentAtts = [...attachments];
    setInput('');
    setAttachments([]);
    onSendMessage(content, currentAtts);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleVoiceTranscript = (text: string) => {
    setInput(prev => (prev ? `${prev} ${text}` : text));
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleFilesSelected = (newFiles: FileAttachment[]) => {
    setAttachments(prev => [...prev, ...newFiles]);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const insertSymbol = (latex: string) => {
    setInput(prev => prev + latex);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    `Explain ${currentTopic?.title || 'this topic'} step by step`,
    `Give me a 10-mark SEC exam question on this`,
    `Show the SEC Formulae Booklet page for this`,
    `Give me an intuitive real-world analogy`
  ];

  const mathToolbarSymbols = [
    { label: 'x²', latex: 'x^2' },
    { label: '√x', latex: '\\sqrt{x}' },
    { label: 'd/dx', latex: '\\frac{d}{dx}' },
    { label: '∫', latex: '\\int' },
    { label: 'θ', latex: '\\theta' },
    { label: 'π', latex: '\\pi' },
    { label: '±', latex: '\\pm' },
    { label: 'f\'(x)', latex: 'f\'(x)' },
    { label: 'Fraction', latex: '\\frac{a}{b}' }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] max-w-5xl mx-auto">
      {/* Topic Banner */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 truncate">
          <span className="font-semibold text-emerald-400">
            {currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-200 font-medium truncate">
            {currentTopic?.title || 'Leaving Certificate Mathematics'}
          </span>
          {currentTopic?.secFormulaPage && (
            <span className="text-[10px] font-mono text-amber-300 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
              Tables p.{currentTopic.secFormulaPage}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenFormulas}
            className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-medium"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Formulae Booklet</span>
          </button>
          {messages.length > 0 && (
            <button
              onClick={onClearChat}
              className="text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-800"
              title="Reset Chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 max-w-lg mx-auto animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center shadow-xl shadow-emerald-950/60 border border-emerald-400/30">
              <span className="text-2xl">🇮🇪</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-100">
                Dia duit! I'm your Leaving Cert Tutor.
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Specialised in {currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'} Mathematics. Type, speak your question, or upload photos/PDFs of your past papers or copybook.
              </p>
            </div>

            {/* Quick action chips */}
            <div className="w-full pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(prompt)}
                  className="p-3 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-800 hover:border-emerald-500/40 text-xs text-slate-300 transition-all text-left group"
                >
                  <span className="text-emerald-400 group-hover:text-emerald-300 font-semibold block text-[11px] mb-0.5">
                    Prompt {idx + 1}
                  </span>
                  <span className="line-clamp-2">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 shadow-md ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-slate-950 font-medium rounded-tr-xs'
                    : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-xs'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Leaving Cert Tutor 🇮🇪</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Voice Read Aloud Button */}
                        <VoiceReadAloudButton textToRead={msg.content} label="Listen" />

                        <button
                          onClick={() => copyToClipboard(msg.id, msg.content)}
                          className="text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-800 transition-colors"
                          title="Copy solution"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {msg.attachments && msg.attachments.length > 0 && (
                      <AttachmentViewer attachments={msg.attachments} readOnly />
                    )}

                    <MathMarkdown content={msg.content} />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {msg.attachments && msg.attachments.length > 0 && (
                      <AttachmentViewer attachments={msg.attachments} readOnly />
                    )}
                    {msg.content && (
                      <div className="text-xs sm:text-sm font-sans leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-start max-w-[85%]">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 rounded-tl-xs flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400 font-mono">
                Consulting Leaving Certificate curriculum & SEC standards...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Composing Area & Input Bar */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-2">
        {/* Pending Attachments List */}
        {attachments.length > 0 && (
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center justify-between pb-1 px-1">
              <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                <Paperclip className="w-3.5 h-3.5" /> Attached Files ({attachments.length})
              </span>
              <button
                type="button"
                onClick={() => setAttachments([])}
                className="text-[10px] text-slate-400 hover:text-rose-400"
              >
                Clear all
              </button>
            </div>
            <AttachmentViewer
              attachments={attachments}
              onRemove={handleRemoveAttachment}
            />
          </div>
        )}

        {/* Math Quick Symbols Toolbar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-[11px] text-slate-500 font-mono pl-1 pr-1">LaTeX:</span>
          {mathToolbarSymbols.map((sym, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => insertSymbol(sym.latex)}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-mono whitespace-nowrap transition-colors"
            >
              {sym.label}
            </button>
          ))}
        </div>

        {/* Input Form with Multi-Modal Upload & Voice Dictation */}
        <form onSubmit={handleSubmit} className="flex gap-2 items-end">
          {/* File & Camera Upload */}
          <FileUploadZone
            compact
            onFilesSelected={handleFilesSelected}
          />

          {/* Speech Dictation */}
          <SpeechDictationButton
            onTranscript={handleVoiceTranscript}
          />

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask or dictate any Leaving Cert ${currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'} Maths question...`}
              className="w-full p-2.5 sm:p-3 text-xs sm:text-sm bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 resize-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={(!input.trim() && attachments.length === 0) || loading}
            className="p-3 bg-emerald-600 hover:bg-emerald-500 text-slate-950 rounded-xl transition-all shadow-md font-bold disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            title="Send Question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

