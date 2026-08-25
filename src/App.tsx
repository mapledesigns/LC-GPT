import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TopicSidebar } from './components/TopicSidebar';
import { ChatView } from './components/ChatView';
import { PracticeView } from './components/PracticeView';
import { CheckAnswerView } from './components/CheckAnswerView';
import { FormulaReferenceModal } from './components/FormulaReferenceModal';
import { ProviderSettingsModal } from './components/ProviderSettingsModal';
import { SUBJECTS } from './data/curriculum';
import { 
  SubjectCode, 
  LevelCode, 
  TutorMode, 
  TopicInfo, 
  ChatMessage, 
  ProviderStatus,
  AIProviderType,
  FileAttachment
} from './types';

export default function App() {
  const [currentSubject, setCurrentSubject] = useState<SubjectCode>('MATHS');
  const [currentLevel, setCurrentLevel] = useState<LevelCode>('HL');
  const [currentMode, setCurrentMode] = useState<TutorMode>('tutor');
  
  // Default to Strand 5: Differentiation & Rules
  const mathsSubject = SUBJECTS.find(s => s.code === 'MATHS') || SUBJECTS[0];
  const allMathsTopics = (mathsSubject.strands || []).flatMap(s => s.topics);
  const [selectedTopic, setSelectedTopic] = useState<TopicInfo | null>(
    allMathsTopics.find(t => t.id === 'calc-diff-rules') || allMathsTopics[0] || null
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formulasModalOpen, setFormulasModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(null);

  // Fetch initial provider status
  const fetchProviderStatus = async () => {
    try {
      const res = await fetch('/api/provider-status');
      if (res.ok) {
        const data = await res.json();
        setProviderStatus(data);
      }
    } catch (e) {
      console.error('Failed to fetch provider status:', e);
    }
  };

  useEffect(() => {
    fetchProviderStatus();
  }, []);

  const handleSendMessage = async (content: string, attachments?: FileAttachment[]) => {
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
      topicId: selectedTopic?.id,
      mode: currentMode,
      attachments
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          mode: currentMode,
          level: currentLevel,
          topicTitle: selectedTopic?.title
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get tutor response');
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content: data.text,
        timestamp: Date.now(),
        sources: data.sources
      };

      setMessages([...newMessages, botMsg]);
      fetchProviderStatus(); // Refresh quota count
    } catch (e: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `**Tutor Error:** ${e.message}\n\n*Tip: You can click the Provider button in the top right to verify your Cloudflare or Ollama settings.*`,
        timestamp: Date.now()
      };
      setMessages([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Header */}
      <Header
        currentSubject={currentSubject}
        onSelectSubject={setCurrentSubject}
        currentLevel={currentLevel}
        onSelectLevel={setCurrentLevel}
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        providerStatus={providerStatus}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenFormulas={() => setFormulasModalOpen(true)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Curriculum Topics Sidebar */}
        <TopicSidebar
          strands={mathsSubject.strands || []}
          selectedTopic={selectedTopic}
          onSelectTopic={(topic) => {
            setSelectedTopic(topic);
            // If in teach_me or tutor mode, post a starter prompt if chat is empty
            if (messages.length === 0) {
              handleSendMessage(`Let's start learning ${topic.title} (${currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'}). What are the core concepts and standard SEC formulas?`);
            }
          }}
          currentLevel={currentLevel}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Dynamic Mode Views */}
        <main className="flex-1 overflow-y-auto bg-slate-950">
          {currentMode === 'practice' || currentMode === 'exam' ? (
            <PracticeView
              currentTopic={selectedTopic}
              currentLevel={currentLevel}
              onOpenFormulas={() => setFormulasModalOpen(true)}
            />
          ) : currentMode === 'check_answer' ? (
            <CheckAnswerView
              currentLevel={currentLevel}
              onOpenFormulas={() => setFormulasModalOpen(true)}
            />
          ) : (
            <ChatView
              messages={messages}
              onSendMessage={handleSendMessage}
              loading={loading}
              currentTopic={selectedTopic}
              currentLevel={currentLevel}
              currentMode={currentMode}
              onOpenFormulas={() => setFormulasModalOpen(true)}
              onClearChat={handleClearChat}
            />
          )}
        </main>
      </div>

      {/* Official SEC Formulae & Tables Modal */}
      <FormulaReferenceModal
        isOpen={formulasModalOpen}
        onClose={() => setFormulasModalOpen(false)}
        defaultPage={selectedTopic?.secFormulaPage}
      />

      {/* AI Provider Config Modal */}
      <ProviderSettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        status={providerStatus}
        onProviderChange={(provider) => {
          fetchProviderStatus();
        }}
        onRefreshStatus={fetchProviderStatus}
      />
    </div>
  );
}
