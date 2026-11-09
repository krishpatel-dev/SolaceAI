import { create } from 'zustand';
import { Message, Conversation } from '../types';
import { ChatMessage } from '../lib/openai';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  isTyping: boolean;

  setConversations: (convos: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setTyping: (typing: boolean) => void;
  clearChat: () => void;

  // Build OpenAI-compatible message history
  getOpenAIHistory: () => ChatMessage[];
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isTyping: false,

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (id) => set({ activeConversationId: id }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages }),
  setTyping: (isTyping) => set({ isTyping }),
  clearChat: () => set({ messages: [], activeConversationId: null }),

  getOpenAIHistory: () => {
    // Keep last 20 messages for context window efficiency
    const recent = get().messages.slice(-20);
    return recent.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));
  },
}));
