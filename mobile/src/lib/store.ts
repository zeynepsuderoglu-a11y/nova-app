import { create } from 'zustand';
import { WritingTypeId } from '../constants';

interface User {
  id: string;
  email: string;
  name: string;
  isPro: boolean;
  totalPages: number;
}

interface Book {
  id: string;
  title: string;
  writingType: WritingTypeId;
  pageCount: number;
  lastSessionSummary?: string;
  lastCliffhanger?: string;
  createdAt: string;
}

interface Message {
  id: string;
  role: 'nova' | 'user';
  content: string;
  createdAt: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  activeBook: Book | null;
  messages: Message[];
  isNovaTyping: boolean;

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setActiveBook: (book: Book | null) => void;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  setNovaTyping: (val: boolean) => void;
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  token: null,
  activeBook: null,
  messages: [],
  isNovaTyping: false,

  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setActiveBook: (book) => set({ activeBook: book }),
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  setMessages: (msgs) => set({ messages: msgs }),
  setNovaTyping: (val) => set({ isNovaTyping: val }),
  reset: () => set({ user: null, token: null, activeBook: null, messages: [] }),
}));
