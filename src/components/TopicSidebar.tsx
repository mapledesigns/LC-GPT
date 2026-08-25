import React, { useState } from 'react';
import { Search, ChevronRight, BookOpen, Layers, CheckCircle, Tag } from 'lucide-react';
import { StrandInfo, TopicInfo, LevelCode } from '../types';

interface TopicSidebarProps {
  strands: StrandInfo[];
  selectedTopic: TopicInfo | null;
  onSelectTopic: (topic: TopicInfo) => void;
  currentLevel: LevelCode;
  isOpen: boolean;
  onClose: () => void;
}

export const TopicSidebar: React.FC<TopicSidebarProps> = ({
  strands,
  selectedTopic,
  onSelectTopic,
  currentLevel,
  isOpen,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedStrands, setExpandedStrands] = useState<number[]>([1, 2, 3, 4, 5]);

  const toggleStrand = (strandNumber: number) => {
    setExpandedStrands(prev =>
      prev.includes(strandNumber) ? prev.filter(n => n !== strandNumber) : [...prev, strandNumber]
    );
  };

  const filteredStrands = strands.map(strand => {
    const matchingTopics = strand.topics.filter(topic => {
      const matchesLevel = topic.levels.includes(currentLevel);
      const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            topic.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesLevel && matchesSearch;
    });
    return { ...strand, topics: matchingTopics };
  }).filter(strand => strand.topics.length > 0);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 z-30 lg:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static top-16 bottom-0 left-0 z-30 w-72 sm:w-80 bg-slate-950 border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header & Search */}
        <div className="p-3.5 border-b border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Curriculum Strands (1–5)</span>
            </div>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
              {currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'}
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search differentiation, trig..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-900/90 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/60 transition-colors"
            />
          </div>
        </div>

        {/* Strands & Topics List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
          {filteredStrands.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No curriculum topics match "{searchQuery}" for {currentLevel === 'HL' ? 'Higher Level' : 'Ordinary Level'}.
            </div>
          ) : (
            filteredStrands.map(strand => {
              const isExpanded = expandedStrands.includes(strand.number);
              return (
                <div key={strand.number} className="rounded-xl border border-slate-800/60 bg-slate-900/40 overflow-hidden">
                  <button
                    onClick={() => toggleStrand(strand.number)}
                    className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-emerald-950 text-emerald-300 font-mono text-[11px] font-bold flex items-center justify-center border border-emerald-800/40">
                        {strand.number}
                      </span>
                      <span className="text-xs font-semibold text-slate-200 tracking-tight">
                        {strand.name}
                      </span>
                    </div>
                    <ChevronRight
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        isExpanded ? 'rotate-90 text-emerald-400' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="divide-y divide-slate-800/40 px-1 pb-1">
                      {strand.topics.map(topic => {
                        const isSelected = selectedTopic?.id === topic.id;
                        return (
                          <button
                            key={topic.id}
                            onClick={() => {
                              onSelectTopic(topic);
                              if (window.innerWidth < 1024) onClose();
                            }}
                            className={`w-full text-left p-2 rounded-lg text-xs transition-all my-0.5 ${
                              isSelected
                                ? 'bg-emerald-950/60 text-emerald-200 border border-emerald-800/50 shadow-sm'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="font-medium line-clamp-1">{topic.title}</span>
                              {topic.secFormulaPage && (
                                <span className="text-[9px] font-mono text-amber-300/80 bg-amber-950/40 px-1 py-0.2 rounded border border-amber-800/30 whitespace-nowrap">
                                  p.{topic.secFormulaPage}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                              {topic.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/90 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3 text-emerald-400" /> NCCA Syllabus
          </span>
          <span className="text-emerald-400 font-mono">100% Free / Open</span>
        </div>
      </aside>
    </>
  );
};
