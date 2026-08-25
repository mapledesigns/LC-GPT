import React from 'react';
import { 
  Calculator, 
  BookOpen, 
  GraduationCap, 
  Zap, 
  CheckCircle2, 
  FileText, 
  Settings2, 
  Layers,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { SubjectCode, LevelCode, TutorMode, ProviderStatus } from '../types';
import { SUBJECTS } from '../data/curriculum';

interface HeaderProps {
  currentSubject: SubjectCode;
  onSelectSubject: (code: SubjectCode) => void;
  currentLevel: LevelCode;
  onSelectLevel: (level: LevelCode) => void;
  currentMode: TutorMode;
  onSelectMode: (mode: TutorMode) => void;
  providerStatus: ProviderStatus | null;
  onOpenSettings: () => void;
  onOpenFormulas: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSubject,
  onSelectSubject,
  currentLevel,
  onSelectLevel,
  currentMode,
  onSelectMode,
  providerStatus,
  onOpenSettings,
  onOpenFormulas,
  onToggleSidebar
}) => {
  const [subjectDropdownOpen, setSubjectDropdownOpen] = React.useState(false);
  const selectedSubjectInfo = SUBJECTS.find(s => s.code === currentSubject) || SUBJECTS[0];

  const modes: { id: TutorMode; label: string; icon: React.ReactNode; desc: string }[] = [
    { id: 'tutor', label: 'Tutor', icon: <GraduationCap className="w-4 h-4" />, desc: 'Interactive Q&A' },
    { id: 'teach_me', label: 'Teach Me', icon: <BookOpen className="w-4 h-4" />, desc: 'Step-by-step topic mastery' },
    { id: 'practice', label: 'Practice', icon: <Calculator className="w-4 h-4" />, desc: 'SEC exam questions' },
    { id: 'exam', label: 'Exam Mode', icon: <Zap className="w-4 h-4" />, desc: 'Simulated Section A/B papers' },
    { id: 'check_answer', label: 'Check Answer', icon: <CheckCircle2 className="w-4 h-4" />, desc: 'SEC marking breakdown' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      {/* Top Main Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        {/* Brand & Sidebar Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/60 lg:hidden transition-colors"
            title="Toggle Curriculum Topics"
          >
            <Layers className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-950/50 border border-emerald-400/20">
              <span className="text-base font-bold text-slate-950">🇮🇪</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base text-slate-100 tracking-tight flex items-center gap-1.5">
                  Leaving Cert GPT
                </h1>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-semibold">
                  SEC 2026 Ready
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Open-Source AI Tutor for Irish Leaving Certificate
              </p>
            </div>
          </div>
        </div>

        {/* Subject & Level Selectors */}
        <div className="flex items-center gap-2">
          {/* Subject Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-200 transition-all shadow-sm"
            >
              <Calculator className="w-3.5 h-3.5 text-emerald-400" />
              <span className="truncate max-w-[90px] sm:max-w-[120px]">{selectedSubjectInfo.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {subjectDropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => setSubjectDropdownOpen(false)} 
                />
                <div className="absolute right-0 mt-1.5 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 z-30 divide-y divide-slate-800/80">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Available Subjects
                  </div>
                  <div className="py-1">
                    {SUBJECTS.map(subject => (
                      <button
                        key={subject.code}
                        disabled={subject.status === 'coming_soon'}
                        onClick={() => {
                          onSelectSubject(subject.code);
                          setSubjectDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                          subject.code === currentSubject 
                            ? 'bg-emerald-950/40 text-emerald-300 font-medium' 
                            : subject.status === 'active' 
                              ? 'text-slate-200 hover:bg-slate-800' 
                              : 'text-slate-500 cursor-not-allowed opacity-60'
                        }`}
                      >
                        <span>{subject.name}</span>
                        {subject.status === 'active' ? (
                          <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800/40">Active</span>
                        ) : (
                          <span className="text-[9px] text-slate-400">Coming soon</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Higher Level / Ordinary Level Toggle */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              onClick={() => onSelectLevel('HL')}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                currentLevel === 'HL'
                  ? 'bg-emerald-600 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Higher Level"
            >
              HL
            </button>
            <button
              onClick={() => onSelectLevel('OL')}
              className={`px-2 sm:px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                currentLevel === 'OL'
                  ? 'bg-emerald-600 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Ordinary Level"
            >
              OL
            </button>
          </div>

          {/* Formula Booklet Reference Button */}
          <button
            onClick={onOpenFormulas}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-amber-300 font-medium transition-colors"
            title="Official SEC Formulae & Tables Booklet"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Formulae & Tables</span>
          </button>

          {/* AI Provider Indicator & Settings */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs transition-colors"
            title="Configure AI Provider (Cloudflare / Ollama / Gemini)"
          >
            <span className={`w-2 h-2 rounded-full ${providerStatus?.connection.ok ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="hidden md:inline text-slate-300 capitalize text-[11px] font-mono">
              {providerStatus?.activeProvider === 'cloudflare' ? 'Cloudflare Workers AI' : providerStatus?.activeProvider === 'ollama' ? 'Local Ollama' : 'Gemini'}
            </span>
            <Settings2 className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 overflow-x-auto scrollbar-none border-t border-slate-900">
        <nav className="flex space-x-1 sm:space-x-2 py-1.5">
          {modes.map((mode) => {
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
                }`}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
