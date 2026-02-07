import React from 'react';
import { User, Bot } from 'lucide-react';
import { clsx } from 'clsx';

interface ChatBubbleProps {
  role: 'user' | 'assistant';
  content: string;
}

export const ChatBubble = ({ role, content }: ChatBubbleProps) => {
  const isUser = role === 'user';

  return (
    <div className={clsx('flex w-full mb-6', isUser ? 'justify-end' : 'justify-start')}>
      <div className={clsx('flex max-w-[80%] gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>

        {/* Avatar */}
        <div className={clsx(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
          isUser ? 'bg-white text-black border-white' : 'bg-black text-white border-gray-700'
        )}>
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Message Content */}
        <div className={clsx(
          'px-4 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap',
          isUser
            ? 'bg-white text-black rounded-tr-sm'
            : 'bg-gray-900/50 text-gray-200 rounded-tl-sm border border-gray-800'
        )}>
          {content}
        </div>
      </div>
    </div>
  );
};
