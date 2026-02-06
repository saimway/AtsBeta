import React from 'react';
import { X, Sparkles, Armchair, BookOpen, Scale } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SYSTEM_PROMPTS } from '@/lib/models';
import { clsx } from 'clsx';

interface VoiceSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  personality: keyof typeof SYSTEM_PROMPTS;
  setPersonality: (p: keyof typeof SYSTEM_PROMPTS) => void;
  voice: string;
  setVoice: (v: string) => void;
}

const VOICES = [
  { id: 'aura-asteria-en', name: 'Ara', label: 'Upbeat Female' },
  { id: 'aura-luna-en', name: 'Eve', label: 'Soothing Female' },
  { id: 'aura-orion-en', name: 'Leo', label: 'British Male' },
];

const PERSONALITIES = [
  { id: 'ASSISTANT', icon: Sparkles, label: 'Assistant' },
  { id: 'THERAPIST', icon: Armchair, label: '"Therapist"' },
  { id: 'STORYTELLER', icon: BookOpen, label: 'Storyteller' },
  { id: 'UNHINGED', icon: Scale, label: 'Unhinged' },
];

export const VoiceSettings = ({
  isOpen, onClose, personality, setPersonality, voice, setVoice
}: VoiceSettingsProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-black p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="h-1 w-10 bg-gray-800 rounded-full mx-auto absolute left-0 right-0 top-3" />
          <h2 className="text-xl font-medium text-white mx-auto mt-2">Voice Settings</h2>
          <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Personality Section */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Personality</h3>
          <div className="grid grid-cols-4 gap-2">
            {PERSONALITIES.map((p) => (
              <button
                key={p.id}
                onClick={() => setPersonality(p.id as any)}
                className={clsx(
                  'flex flex-col items-center justify-center p-3 rounded-xl border transition-all h-24',
                  personality === p.id
                    ? 'border-white bg-gray-900 text-white'
                    : 'border-gray-800 bg-transparent text-gray-500 hover:bg-gray-900/50'
                )}
              >
                <p.icon size={20} className="mb-2" />
                <span className="text-xs">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Voice Section */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Voice</h3>
          <div className="grid grid-cols-3 gap-2">
            {VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => setVoice(v.id)}
                className={clsx(
                  'flex flex-col items-start p-3 rounded-xl border transition-all text-left',
                  voice === v.id
                    ? 'border-white bg-gray-900'
                    : 'border-gray-800 bg-transparent hover:bg-gray-900/50'
                )}
              >
                <span className={clsx("text-sm font-medium", voice === v.id ? 'text-white' : 'text-gray-300')}>
                    {v.name}
                </span>
                <span className="text-xs text-gray-500">{v.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Speed (Static for now) */}
        <div className="mb-4 opacity-50 pointer-events-none">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Voice Speed</h3>
             <div className="flex items-center gap-2">
                <div className="h-1 bg-gray-800 flex-1 rounded-full overflow-hidden">
                    <div className="h-full w-1/3 bg-white"></div>
                </div>
                <span className="text-xs text-white border border-white px-2 py-1 rounded-full">1.0x</span>
             </div>
        </div>

      </div>
    </div>
  );
};
