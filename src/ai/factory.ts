import { AIProvider } from './interfaces';
import { CloudflareWorkersAIProvider } from './cloudflare-provider';
import { OllamaProvider } from './ollama-provider';
import { GeminiProvider } from './gemini-provider';
import { AIProviderType } from '../types';

let currentOverrideProvider: AIProviderType | null = null;

export function setRuntimeProvider(type: AIProviderType) {
  currentOverrideProvider = type;
}

export function getRuntimeProvider(): AIProviderType {
  if (currentOverrideProvider) return currentOverrideProvider;
  
  const envProvider = (process.env.AI_PROVIDER || '').toLowerCase() as AIProviderType;
  if (envProvider === 'cloudflare' || envProvider === 'ollama' || envProvider === 'gemini') {
    return envProvider;
  }
  
  // Default to Gemini if GEMINI_API_KEY is present in dev, else Cloudflare
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') {
    return 'gemini';
  }
  if (process.env.CLOUDFLARE_API_TOKEN) {
    return 'cloudflare';
  }
  return 'ollama';
}

export function getAIProvider(typeOverride?: AIProviderType): AIProvider {
  const selectedType = typeOverride || getRuntimeProvider();

  switch (selectedType) {
    case 'cloudflare':
      return new CloudflareWorkersAIProvider();
    case 'ollama':
      return new OllamaProvider();
    case 'gemini':
      return new GeminiProvider();
    default:
      return new GeminiProvider();
  }
}
