import React, { useEffect, useRef } from "react";

export default function VoiceNarrator({ text, isPlaying, onComplete }) {
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!text || !isPlaying) return;

    // Check if speech synthesis is available
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
      if (onComplete) onComplete();
      return;
    }

    // Cancel any existing speech
    speechSynthesis.cancel();

    // Wait a bit for voices to load if they haven't already
    const startSpeaking = () => {
      try {
        // Create new utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utteranceRef.current = utterance;

        // Configure voice settings
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 0.8;

        // Try to use a clear English voice
        const voices = speechSynthesis.getVoices();
        const englishVoice = voices.find(voice => 
          voice.lang.startsWith('en') && (voice.name.includes('Female') || voice.name.includes('Google'))
        ) || voices.find(voice => voice.lang.startsWith('en')) || voices[0];
        
        if (englishVoice) {
          utterance.voice = englishVoice;
        }

        // Event listeners
        utterance.onend = () => {
          if (onComplete) onComplete();
        };

        utterance.onerror = (event) => {
          console.warn('Speech synthesis error:', event.error);
          // Still call onComplete even if speech fails
          if (onComplete) onComplete();
        };

        // Start speaking
        speechSynthesis.speak(utterance);

      } catch (error) {
        console.warn('Speech synthesis failed:', error);
        if (onComplete) onComplete();
      }
    };

    // Check if voices are loaded, if not wait for them
    if (speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener('voiceschanged', startSpeaking, { once: true });
      // Fallback timeout in case voiceschanged never fires
      setTimeout(startSpeaking, 1000);
    } else {
      startSpeaking();
    }

    return () => {
      if (utteranceRef.current) {
        speechSynthesis.cancel();
      }
    };
  }, [text, isPlaying, onComplete]);

  // Stop speech when component unmounts or isPlaying becomes false
  useEffect(() => {
    if (!isPlaying) {
      speechSynthesis.cancel();
    }
  }, [isPlaying]);

  return null; // This component doesn't render anything
}