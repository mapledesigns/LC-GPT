import { useState, useEffect, useRef, useCallback } from 'react';

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  isSupported: {
    stt: boolean;
    tts: boolean;
  };
  error: string | null;
}

export function useVoice() {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  const isSttSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  const isTtsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  const startListening = useCallback((onResultCallback?: (text: string) => void) => {
    setError(null);
    if (!isSttSupported) {
      setError('Speech recognition is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-IE'; // Irish English default, falls back gracefully

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            currentText += trans + ' ';
            if (onResultCallback) {
              onResultCallback(trans.trim());
            }
          } else {
            currentText += trans;
          }
        }
        setTranscript(currentText);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          setError(`Microphone note: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err: any) {
      console.warn('Failed to start speech recognition:', err);
      setError(err?.message || 'Failed to start microphone');
      setIsListening(false);
    }
  }, [isSttSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);
  }, []);

  // Text-To-Speech (TTS)
  const speakText = useCallback((rawText: string, onEndCallback?: () => void) => {
    if (!isTtsSupported || !synthRef.current) {
      setError('Speech synthesis is not supported in this browser.');
      return;
    }

    // Cancel any ongoing speech
    synthRef.current.cancel();

    // Clean mathematical LaTeX formulas into readable speech text
    const cleanText = rawText
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
      .replace(/\\sqrt\{([^}]+)\}/g, 'square root of $1')
      .replace(/\^2/g, ' squared ')
      .replace(/\^3/g, ' cubed ')
      .replace(/\^([0-9]+)/g, ' to the power of $1 ')
      .replace(/\\cdot/g, ' times ')
      .replace(/\\times/g, ' times ')
      .replace(/\\int/g, ' integral of ')
      .replace(/\\sum/g, ' sum of ')
      .replace(/\\pi/g, ' pi ')
      .replace(/\\theta/g, ' theta ')
      .replace(/\\le/g, ' less than or equal to ')
      .replace(/\\ge/g, ' greater than or equal to ')
      .replace(/\\neq/g, ' not equal to ')
      .replace(/\\pm/g, ' plus or minus ')
      .replace(/\$/g, '')
      .replace(/#{1,6}\s+/g, '') // remove markdown headings
      .replace(/\*\*([^*]+)\*\*/g, '$1') // remove bold
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // links

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-IE';

    // Try finding an English / Irish voice
    const voices = synthRef.current.getVoices();
    const irishVoice = voices.find(v => v.lang.includes('en-IE') || v.lang.includes('ga-IE'));
    const britishVoice = voices.find(v => v.lang.includes('en-GB'));
    const englishVoice = voices.find(v => v.lang.startsWith('en'));

    if (irishVoice) {
      utterance.voice = irishVoice;
    } else if (britishVoice) {
      utterance.voice = britishVoice;
    } else if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      setIsSpeaking(false);
    };

    synthRef.current.speak(utterance);
  }, [isTtsSupported]);

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    error,
    isSupported: {
      stt: isSttSupported,
      tts: isTtsSupported
    },
    startListening,
    stopListening,
    speakText,
    stopSpeaking
  };
}
