import React from 'react';
import { Plus, MessageSquare, LogIn, Settings, Trash2, Split, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useChatStore } from '@/hooks/useChatStore';
import { clsx } from 'clsx';
import { supabase } from '@/lib/supabaseClient';

export const Sidebar = () => {
  const {
    chats,
    activeChatId,
    setActiveChat,
    createChat,
    deleteChat,
    toggleSplitView,
    isSplitView,
    splitChatId,
    setSplitChat,
    setLoginOpen,
    user,
    setUser
  } = useChatStore();

  const handleNewChat = () => {
    createChat();
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteChat(id);
  };

  const handleSelectChat = (id: string) => {
    if (isSplitView && activeChatId && activeChatId !== id) {
        setActiveChat(id);
    } else {
        setActiveChat(id);
    }
  };

  const handleSplitSelect = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if (!isSplitView) {
          toggleSplitView();
      }
      setSplitChat(id);
  };

  const handleLogout = async () => {
      if (supabase) {
          await supabase.auth.signOut();
          setUser(null);
      }
  };

  return (
    <div className="flex flex-col h-full w-64 border-r border-gray-900 bg-black text-white shrink-0">
      <div className="p-4 border-b border-gray-900 space-y-2">
        <Button className="w-full justify-start gap-2" variant="outline" onClick={handleNewChat}>
          <Plus size={16} />
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {chats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => handleSelectChat(chat.id)}
            className={clsx(
              "group flex items-center justify-between w-full p-2 rounded-lg cursor-pointer transition-colors",
              activeChatId === chat.id ? "bg-gray-900 text-white" : "text-gray-400 hover:bg-gray-900/50 hover:text-gray-200"
            )}
          >
            <div className="flex items-center overflow-hidden">
                <MessageSquare size={14} className="mr-2 shrink-0" />
                <span className="text-sm truncate max-w-[120px]">
                    {chat.messages[0]?.content || 'New Conversation'}
                </span>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                <button
                    onClick={(e) => handleSplitSelect(e, chat.id)}
                    className="p-1 hover:text-white"
                    title="Open in Split View"
                >
                    <Split size={12} />
                </button>
                <button
                    onClick={(e) => handleDelete(e, chat.id)}
                    className="p-1 hover:text-red-500"
                >
                    <Trash2 size={12} />
                </button>
            </div>
          </div>
        ))}
        {chats.length === 0 && (
            <div className="p-4 text-center text-xs text-gray-600">
                No chats yet.
            </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-900 space-y-2">
        <Button variant="ghost" className="w-full justify-start text-sm" onClick={toggleSplitView}>
          <Split size={16} className="mr-2" />
          {isSplitView ? 'Close Split View' : 'Split View'}
        </Button>
        {/* Settings button placeholder - maybe opens same modal? for now just UI */}
        <Button variant="ghost" className="w-full justify-start text-sm">
          <Settings size={16} className="mr-2" />
          Settings
        </Button>

        {user ? (
            <Button variant="ghost" className="w-full justify-start text-sm text-red-400 hover:text-red-300" onClick={handleLogout}>
              <LogOut size={16} className="mr-2" />
              Logout
            </Button>
        ) : (
            <Button variant="ghost" className="w-full justify-start text-sm" onClick={() => setLoginOpen(true)}>
              <LogIn size={16} className="mr-2" />
              Login
            </Button>
        )}
      </div>
    </div>
  );
};
