import React, { useRef, useState, useEffect } from 'react';
import { useChatStore, Message } from '@/hooks/useChatStore';
import { ChatBubble } from '@/components/Chat/ChatBubble';
import { ChatInput } from '@/components/Chat/ChatInput';
import { VoiceSettings } from '@/components/Voice/VoiceSettings';
import { VoiceVisualizer } from '@/components/Voice/VoiceVisualizer';
import { SYSTEM_PROMPTS } from '@/lib/models';
import { Mic, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ChatInterfaceProps {
  chatId: string;
  isSplit?: boolean;
  onCloseSplit?: () => void;
}

export const ChatInterface = ({ chatId, isSplit, onCloseSplit }: ChatInterfaceProps) => {
  const { chats, addMessage, updateMessage, personality, voiceId, setPersonality, setVoiceId } = useChatStore();
  const chat = chats.find((c) => c.id === chatId);

  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages]);

  const handleSend = async (content: string) => {
    if (!chat || isLoading) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    addMessage(chatId, userMsg);
    setIsLoading(true);

    try {
      const apiMessages = chat.messages.concat(userMsg).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          modelId: chat.modelId,
          systemPrompt: SYSTEM_PROMPTS[personality],
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch response');
      if (!response.body) throw new Error('No body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = '';
      const aiMsgId = crypto.randomUUID();

      addMessage(chatId, {
        id: aiMsgId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        aiContent += chunk;
        updateMessage(chatId, aiMsgId, aiContent);
      }

    } catch (error) {
      console.error(error);
      addMessage(chatId, {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Error: Could not reach ATS AI.',
        timestamp: Date.now(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!chat) return <div className="flex-1 flex items-center justify-center text-gray-500">Select a chat</div>;

  return (
    <div className="flex flex-col h-full bg-black relative border-r border-gray-900 last:border-r-0">
      <div className="flex items-center justify-between p-4 border-b border-gray-900 bg-black/90 backdrop-blur z-10">
         <div className="flex items-center gap-2">
             <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
             <span className="font-bold text-white tracking-widest text-sm">{chat.modelId.toUpperCase()}</span>
         </div>
         {isSplit && (
             <Button variant="ghost" size="icon" onClick={onCloseSplit}>
                 <X size={16} />
             </Button>
         )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar pb-32">
        {chat.messages.map((msg) => (
          <ChatBubble key={msg.id} role={msg.role as any} content={msg.content} />
        ))}
        {isLoading && chat.messages[chat.messages.length - 1]?.role !== 'assistant' && (
           <div className="flex justify-start w-full mb-6">
               <div className="flex items-center gap-2 px-4 py-2 bg-gray-900/50 rounded-2xl rounded-tl-sm border border-gray-800 text-gray-400 text-sm">
                   Thinking...
               </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {isListening && (
          <div className="absolute bottom-20 left-4 right-4 z-10">
              <VoiceVisualizer stream={mediaStream} isListening={isListening} />
          </div>
      )}

      <ChatInput
        onSend={handleSend}
        onVoiceClick={() => setIsVoiceOpen(true)}
        disabled={isLoading}
      />

      <VoiceSettings
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        personality={personality}
        setPersonality={setPersonality}
        voice={voiceId}
        setVoice={setVoiceId}
      />
    </div>
  );
};
