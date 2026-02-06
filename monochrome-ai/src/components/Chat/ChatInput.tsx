import React, { useState } from 'react';
import { Send, Mic } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ChatInputProps {
  onSend: (message: string) => void;
  onVoiceClick: () => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSend, onVoiceClick, disabled }: ChatInputProps) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    onSend(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-gray-900 bg-black">
      <div className="relative flex items-center gap-2 max-w-3xl mx-auto p-2 border border-gray-800 rounded-xl bg-gray-950/50 focus-within:ring-1 focus-within:ring-gray-600 transition-all">

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask ATS AI..."
          className="flex-1 bg-transparent text-white placeholder:text-gray-600 resize-none outline-none max-h-32 min-h-[24px] py-1 px-2 text-sm no-scrollbar"
          rows={1}
          disabled={disabled}
        />

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white"
            onClick={onVoiceClick}
            type="button"
          >
            <Mic size={18} />
          </Button>

          <Button
            variant={input.trim() ? 'solid' : 'ghost'}
            size="icon"
            className={input.trim() ? '' : 'text-gray-600'}
            onClick={handleSend}
            disabled={disabled || !input.trim()}
          >
            <Send size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};
