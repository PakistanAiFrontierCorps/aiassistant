import { create } from "zustand";

interface ChatState {
    messages: { role: "user" | "assistant"; content: string }[];
    isTalking: boolean;
    isLoading: boolean;
    addMessage: (role: "user" | "assistant", content: string) => void;
    setTalking: (talking: boolean) => void;
    setLoading: (loading: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    messages: [],
    isTalking: false,
    isLoading: false,
    addMessage: (role, content) =>
        set((state) => ({ messages: [...state.messages, { role, content }] })),
    setTalking: (talking) => set({ isTalking: talking }),
    setLoading: (loading) => set({ isLoading: loading }),
}));
