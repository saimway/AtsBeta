'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/Layout/Sidebar';
import { ChatInterface } from '@/components/Chat/ChatInterface';
import { LoginModal } from '@/components/Auth/LoginModal';
import { useChatStore } from '@/hooks/useChatStore';

export default function Home() {
  const { activeChatId, chats, createChat, isSplitView, splitChatId, toggleSplitView } = useChatStore();
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
      if (isHydrated && chats.length === 0) {
          createChat();
      }
  }, [isHydrated, chats.length, createChat]);

  if (!isHydrated) return null;

  return (
    <div className="flex h-screen w-full bg-black text-white overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex h-full relative">
        {/* Main Chat Area */}
        {activeChatId ? (
             <div className="flex-1 h-full min-w-0 border-r border-gray-900 last:border-r-0">
                <ChatInterface chatId={activeChatId} />
             </div>
        ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
                Loading...
            </div>
        )}

        {/* Split View Area */}
        {isSplitView && (
            <div className="flex-1 h-full min-w-0 border-l border-gray-900">
                {splitChatId ? (
                    <ChatInterface
                        chatId={splitChatId}
                        isSplit
                        onCloseSplit={toggleSplitView}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4 text-center">
                        <p className="mb-4">Select a chat from the sidebar to compare</p>
                        <p className="text-xs text-gray-700">Click the split icon on a chat item</p>
                    </div>
                )}
            </div>
        )}
      </div>

      <LoginModal />
    </div>
  );
}
