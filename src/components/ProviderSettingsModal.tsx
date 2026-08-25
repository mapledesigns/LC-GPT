import React, { useState } from 'react';
import { X, Cpu, Server, Sparkles, CheckCircle2, AlertCircle, RefreshCw, Zap, ShieldCheck } from 'lucide-react';
import { ProviderStatus, AIProviderType } from '../types';

interface ProviderSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  status: ProviderStatus | null;
  onProviderChange: (provider: AIProviderType) => void;
  onRefreshStatus: () => Promise<void>;
}

export const ProviderSettingsModal: React.FC<ProviderSettingsModalProps> = ({
  isOpen,
  onClose,
  status,
  onProviderChange,
  onRefreshStatus
}) => {
  const [testing, setTesting] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTest = async () => {
    setTesting(true);
    await onRefreshStatus();
    setTesting(false);
  };

  const handleSwitch = async (provider: AIProviderType) => {
    setSwitching(provider);
    try {
      await fetch('/api/set-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider })
      });
      onProviderChange(provider);
      await onRefreshStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setSwitching(null);
    }
  };

  const providers = [
    {
      id: 'cloudflare' as AIProviderType,
      name: 'Cloudflare Workers AI (Production)',
      tag: 'Cloud Edge',
      icon: <Cpu className="w-5 h-5 text-orange-400" />,
      model: '@cf/meta/llama-3.1-8b-instruct',
      desc: 'Runs on Cloudflare global edge network. Free tier enabled (10k Neurons/day). Zero server setup.',
      docs: 'Requires CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in production.'
    },
    {
      id: 'ollama' as AIProviderType,
      name: 'Local Ollama (Open-Source / Offline)',
      tag: 'Local Machine',
      icon: <Server className="w-5 h-5 text-emerald-400" />,
      model: 'llama3.1:8b or qwen2.5-coder:7b',
      desc: 'Runs 100% locally on your machine with Ollama. Zero cloud fees, zero rate limits, completely private.',
      docs: "Requires 'ollama serve' running locally on http://localhost:11434."
    },
    {
      id: 'gemini' as AIProviderType,
      name: 'Google Gemini (Dev Preview / Fallback)',
      tag: 'AI Studio Preview',
      icon: <Sparkles className="w-5 h-5 text-teal-400" />,
      model: 'gemini-2.5-flash',
      desc: 'Active developer preview provider inside Google AI Studio container.',
      docs: 'Enabled via GEMINI_API_KEY for instant testing.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                AI Provider Configuration
              </h2>
              <p className="text-xs text-slate-400">
                Switch seamlessly between Cloudflare Workers AI and Local Ollama
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Active Status Badge & Connection Test */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-400">Current Active Provider:</div>
              <div className="font-semibold text-sm text-emerald-300 capitalize flex items-center gap-2 mt-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                {status?.activeProvider === 'cloudflare' ? 'Cloudflare Workers AI' : status?.activeProvider === 'ollama' ? 'Local Ollama' : 'Google Gemini'}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Status: <span className={status?.connection.ok ? 'text-emerald-400' : 'text-amber-400 font-mono'}>{status?.connection.message || 'Ready'}</span>
                {status?.connection.latencyMs ? ` (${status.connection.latencyMs}ms)` : ''}
              </div>
            </div>

            <button
              onClick={handleTest}
              disabled={testing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition-colors border border-slate-700 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
              <span>{testing ? 'Testing...' : 'Test Connection'}</span>
            </button>
          </div>

          {/* Daily Free-Tier Quota Bar */}
          <div className="p-3 rounded-xl border border-slate-800/80 bg-slate-950/40 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Daily Free-Tier Quota (Safety Guard)
              </span>
              <span className="font-mono text-slate-300">
                {status?.dailyRequestsUsed || 0} / {status?.dailyRequestsLimit || 25} requests
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{
                  width: `${Math.min(100, (((status?.dailyRequestsUsed || 0) / (status?.dailyRequestsLimit || 25)) * 100))}%`
                }}
              />
            </div>
          </div>

          {/* Provider Selection Cards */}
          <div className="space-y-3 pt-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Select Architecture Mode
            </div>

            {providers.map((p) => {
              const isSelected = status?.activeProvider === p.id;
              const isSwitchingThis = switching === p.id;
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-emerald-500/60 bg-emerald-950/20 shadow-md'
                      : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 mt-0.5">
                        {p.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm text-slate-100">{p.name}</h3>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {p.tag}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{p.desc}</p>
                        <div className="text-[11px] font-mono text-emerald-400/80 mt-1.5">
                          Model: {p.model}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 italic">{p.docs}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSwitch(p.id)}
                      disabled={isSelected || Boolean(switching)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                        isSelected
                          ? 'bg-emerald-600 text-slate-950 cursor-default'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                      }`}
                    >
                      {isSelected ? 'Active' : isSwitchingThis ? 'Switching...' : 'Use Provider'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
