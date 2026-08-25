export type SubjectCode = 
  | 'MATHS' 
  | 'PHYS' 
  | 'CHEM' 
  | 'BIOL' 
  | 'BUS' 
  | 'ACC' 
  | 'ECON' 
  | 'ENG';

export type LevelCode = 'HL' | 'OL';

export type TutorMode = 
  | 'tutor' 
  | 'teach_me' 
  | 'practice' 
  | 'exam' 
  | 'check_answer' 
  | 'study_plan' 
  | 'progress';

export type AIProviderType = 'cloudflare' | 'ollama' | 'gemini';

export interface SubjectInfo {
  code: SubjectCode;
  name: string;
  icon: string;
  status: 'active' | 'coming_soon';
  description: string;
  strands?: StrandInfo[];
}

export interface StrandInfo {
  number: number;
  name: string;
  topics: TopicInfo[];
}

export interface TopicInfo {
  id: string;
  title: string;
  strandNumber: number;
  levels: LevelCode[];
  description: string;
  keyFormulas?: string[];
  secFormulaPage?: number; // Page in the official SEC Formulae and Tables booklet
  sampleQuestions?: string[];
}

export interface FileAttachment {
  id: string;
  name: string;
  type: 'image' | 'pdf';
  mimeType: string;
  size: number;
  dataUrl: string; // base64 string or data URL
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  sources?: Citation[];
  topicId?: string;
  mode?: TutorMode;
  attachments?: FileAttachment[];
}

export interface Citation {
  source: string;
  topic: string;
  strand?: string;
  secPage?: number;
  officialRef?: string;
  notes?: string;
}

export interface PracticeQuestion {
  id: string;
  topicId: string;
  topicTitle: string;
  level: LevelCode;
  year?: string;
  paper?: 'Paper 1' | 'Paper 2';
  questionNumber?: string;
  text: string;
  marks: number;
  hints: string[];
  secFormulaPage?: number;
  stepByStepSolution: string;
  markingSchemeBreakdown: {
    step: string;
    marks: number;
    description: string;
  }[];
}

export interface AnswerEvaluation {
  isCorrect: boolean;
  scoreAwarded: number;
  totalMarks: number;
  summary: string;
  strengths: string[];
  errorsIdentified: string[];
  secMarkingCriteria: string;
  stepByStepCorrection: string;
  nextPracticeSuggestion: string;
}

export interface ProviderStatus {
  activeProvider: AIProviderType;
  providerName?: string;
  connection: {
    ok: boolean;
    model: string;
    message: string;
    latencyMs: number;
  };
  configuredProviders: {
    cloudflare: boolean;
    ollama: boolean;
    gemini: boolean;
  };
  dailyRequestsUsed: number;
  dailyRequestsLimit: number;
}
