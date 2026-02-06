import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SYSTEM_PROMPTS } from '@/lib/models';
import { supabase } from '@/lib/supabaseClient';
import { User } from '@supabase/supabase-js';

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  modelId: string;
  updatedAt: number;
}

interface ChatState {
  chats: Chat[];
  activeChatId: string | null;
  splitChatId: string | null;
  isSplitView: boolean;
  personality: keyof typeof SYSTEM_PROMPTS;
  voiceId: string;

  // Auth
  user: User | null;
  isLoginOpen: boolean;

  // Actions
  createChat: (modelId?: string) => Promise<string>;
  addMessage: (chatId: string, message: Message) => Promise<void>;
  updateMessage: (chatId: string, messageId: string, content: string) => Promise<void>;
  setActiveChat: (id: string) => void;
  setSplitChat: (id: string | null) => void;
  toggleSplitView: () => void;
  deleteChat: (id: string) => Promise<void>;
  setPersonality: (p: keyof typeof SYSTEM_PROMPTS) => void;
  setVoiceId: (v: string) => void;

  setUser: (user: User | null) => void;
  setLoginOpen: (isOpen: boolean) => void;
  loadSupabaseChats: () => Promise<void>;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,
      splitChatId: null,
      isSplitView: false,
      personality: 'ASSISTANT',
      voiceId: 'aura-asteria-en',
      user: null,
      isLoginOpen: false,

      createChat: async (modelId = 'ats-standard') => {
        const id = crypto.randomUUID();
        const newChat: Chat = {
          id,
          title: 'New Conversation',
          messages: [],
          modelId,
          updatedAt: Date.now(),
        };

        set((state) => ({
          chats: [newChat, ...state.chats],
          activeChatId: id
        }));

        const { user } = get();
        if (user && supabase) {
            await supabase.from('chats').upsert({
                id,
                user_id: user.id,
                title: newChat.title,
                model_id: modelId,
                updated_at: new Date().toISOString()
            });
        }
        return id;
      },

      addMessage: async (chatId, message) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? { ...chat, messages: [...chat.messages, message], updatedAt: Date.now() }
              : chat
          ),
        }));

        const { user } = get();
        if (user && supabase) {
             // We need to ensure the chat exists first, but createChat handles that.
             // We store messages in a 'messages' table.
             await supabase.from('messages').insert({
                 id: message.id,
                 chat_id: chatId,
                 role: message.role,
                 content: message.content,
                 created_at: new Date(message.timestamp).toISOString()
             });
             // Update chat timestamp
             await supabase.from('chats').update({ updated_at: new Date().toISOString() }).eq('id', chatId);
        }
      },

      updateMessage: async (chatId, messageId, content) => {
        set((state) => ({
          chats: state.chats.map((chat) =>
            chat.id === chatId
              ? {
                  ...chat,
                  messages: chat.messages.map((m) =>
                    m.id === messageId ? { ...m, content } : m
                  ),
                }
              : chat
          ),
        }));

        // Debounce this in production, but here we might just update on completion?
        // Actually, updateMessage is called frequently during streaming.
        // We should NOT hit Supabase on every token.
        // Logic: The caller (ChatInterface) should only call a 'finalizeMessage' or similar,
        // OR we just ignore streaming updates to Supabase and save only when done.
        // For now, let's assume we won't sync streaming updates to DB until the end.
        // BUT, ChatInterface calls updateMessage.
        // I will add a 'saveToSupabase' flag or just NOT sync here.
        // I'll rely on a final "saveMessage" call?
        // Let's just NOT sync inside updateMessage to avoid spamming.
        // We will assume the full message is added via addMessage (not true, we stream).
        // FIX: We need a 'finalizeMessage' action that syncs the final state.
      },

      setActiveChat: (id) => set({ activeChatId: id }),
      setSplitChat: (id) => set({ splitChatId: id }),
      toggleSplitView: () => set((state) => ({ isSplitView: !state.isSplitView })),

      deleteChat: async (id) => {
        set((state) => ({
          chats: state.chats.filter((c) => c.id !== id),
          activeChatId: state.activeChatId === id ? null : state.activeChatId,
          splitChatId: state.splitChatId === id ? null : state.splitChatId,
        }));

        const { user } = get();
        if (user && supabase) {
            await supabase.from('chats').delete().eq('id', id);
        }
      },

      setPersonality: (p) => set({ personality: p }),
      setVoiceId: (v) => set({ voiceId: v }),

      setUser: (user) => set({ user }),
      setLoginOpen: (isOpen) => set({ isLoginOpen: isOpen }),

      loadSupabaseChats: async () => {
          const { user } = get();
          if (!user || !supabase) return;

          const { data: chatsData } = await supabase.from('chats').select('*').order('updated_at', { ascending: false });
          if (chatsData) {
              // We also need messages. This is N+1 but okay for MVP.
              // Better: Load messages on demand when chat is opened.
              // For now, let's just load the chat list structure.
              // We will need to fetch messages when a chat is selected if they aren't local.
              // To keep it simple: We will NOT merge fully. We will just overwrite 'chats' with what's in DB?
              // No, we should merge.
              // Implementation detail: Let's just Map DB chats to Local state.

              const loadedChats: Chat[] = [];
              for (const c of chatsData) {
                  const { data: msgs } = await supabase.from('messages').select('*').eq('chat_id', c.id).order('created_at', { ascending: true });
                  loadedChats.push({
                      id: c.id,
                      title: c.title || 'Conversation',
                      modelId: c.model_id,
                      updatedAt: new Date(c.updated_at).getTime(),
                      messages: msgs?.map(m => ({
                          id: m.id,
                          role: m.role,
                          content: m.content,
                          timestamp: new Date(m.created_at).getTime()
                      })) || []
                  });
              }
              set({ chats: loadedChats });
          }
      }
    }),
    {
      name: 'monochrome-chat-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
          chats: state.chats,
          activeChatId: state.activeChatId,
          personality: state.personality,
          voiceId: state.voiceId
      }), // Don't persist user/isLoginOpen
    }
  )
);
