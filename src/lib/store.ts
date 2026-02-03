import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import type { ChatMessage, Conversation, Model } from "@/types/chat";

export interface UserInfo {
  isAuthenticated: boolean;
  login?: string;
  avatarUrl?: string;
  host?: string;
}

interface ChatStore {
  // State
  conversations: Conversation[];
  currentConversationId: string | null;
  messages: ChatMessage[];
  models: Model[];
  selectedModel: string;
  isGenerating: boolean;
  streamingContent: string;
  isSidebarOpen: boolean;
  user: UserInfo | null;

  // Actions
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (id: string | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  setModels: (models: Model[]) => void;
  setSelectedModel: (modelId: string) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  setStreamingContent: (content: string) => void;
  appendStreamingContent: (delta: string) => void;
  toggleSidebar: () => void;
  setUser: (user: UserInfo | null) => void;

  // Async Actions
  startNewChat: () => void;
  createConversation: () => Promise<string>;
  deleteConversation: (id: string) => Promise<void>;
  loadConversation: (id: string) => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
}

// AbortController for stopping generation
let abortController: AbortController | null = null;

export const useChatStore = create<ChatStore>((set, get) => ({
  // Initial State
  conversations: [],
  currentConversationId: null,
  messages: [],
  models: [],
  selectedModel: "gpt-4.1",
  isGenerating: false,
  streamingContent: "",
  isSidebarOpen: true,
  user: null,

  // Basic Setters
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (id) => set({ currentConversationId: id }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setModels: (models) => set({ models }),
  setSelectedModel: (modelId) => set({ selectedModel: modelId }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setStreamingContent: (content) => set({ streamingContent: content }),
  appendStreamingContent: (delta) =>
    set((state) => ({ streamingContent: state.streamingContent + delta })),
  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setUser: (user) => set({ user }),

  // Start a new chat (just resets state, doesn't create DB entry)
  startNewChat: () => {
    set({
      currentConversationId: null,
      messages: [],
      streamingContent: "",
    });
  },

  // Create new conversation (called when first message is sent)
  createConversation: async () => {
    const { selectedModel } = get();
    const id = uuidv4();
    const now = new Date();

    const conversation: Conversation = {
      id,
      title: "New Chat",
      model: selectedModel,
      createdAt: now,
      updatedAt: now,
    };

    // Save to database
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(conversation),
      });

      if (!response.ok) {
        throw new Error("Failed to create conversation");
      }

      set((state) => ({
        conversations: [conversation, ...state.conversations],
        currentConversationId: id,
        messages: [],
        streamingContent: "",
      }));

      return id;
    } catch (error) {
      toast.error("Failed to create conversation");
      throw error;
    }
  },

  // Delete conversation
  deleteConversation: async (id) => {
    try {
      const response = await fetch(`/api/conversations/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete conversation");
      }

      set((state) => {
        const newConversations = state.conversations.filter((c) => c.id !== id);
        const newCurrentId =
          state.currentConversationId === id
            ? newConversations[0]?.id || null
            : state.currentConversationId;

        return {
          conversations: newConversations,
          currentConversationId: newCurrentId,
          messages: state.currentConversationId === id ? [] : state.messages,
        };
      });

      // Load the new current conversation if there is one
      const { currentConversationId, loadConversation } = get();
      if (currentConversationId) {
        await loadConversation(currentConversationId);
      }

      toast.success("Conversation deleted");
    } catch (error) {
      toast.error("Failed to delete conversation");
      console.error("Delete error:", error);
    }
  },

  // Load conversation messages
  loadConversation: async (id) => {
    set({ currentConversationId: id, messages: [], streamingContent: "" });

    try {
      const response = await fetch(`/api/conversations/${id}/messages`);
      if (response.ok) {
        const messages = await response.json();
        set({
          messages: messages.map((m: ChatMessage) => ({
            ...m,
            createdAt: new Date(m.createdAt),
          })),
        });
      }
    } catch (error) {
      toast.error("Failed to load conversation");
      console.error("Failed to load conversation:", error);
    }
  },

  // Send message and get AI response
  sendMessage: async (content) => {
    const state = get();
    let conversationId = state.currentConversationId;

    // Start streaming response
    set({ isGenerating: true, streamingContent: "" });

    try {
      // Create new conversation if none exists
      if (!conversationId) {
        conversationId = await get().createConversation();
      }

      // Create user message
      const userMessage: ChatMessage = {
        id: uuidv4(),
        conversationId,
        role: "user",
        content,
        createdAt: new Date(),
      };

      // Add user message to state and save to DB
      set((s) => ({ messages: [...s.messages, userMessage] }));

      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userMessage),
      });

      // Update conversation title if it's the first message
      if (state.messages.length === 0) {
        const title = content.slice(0, 50) + (content.length > 50 ? "..." : "");
        await fetch(`/api/conversations/${conversationId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title }),
        });

        set((s) => ({
          conversations: s.conversations.map((c) =>
            c.id === conversationId ? { ...c, title } : c,
          ),
        }));
      }

      abortController = new AbortController();

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          messages: [...get().messages],
          model: get().selectedModel,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No reader available");
      }

      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;

            try {
              const parsed = JSON.parse(data);
              if (parsed.delta) {
                fullContent += parsed.delta;
                set({ streamingContent: fullContent });
              }
              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      // Create assistant message
      const assistantMessage: ChatMessage = {
        id: uuidv4(),
        conversationId,
        role: "assistant",
        content: fullContent,
        createdAt: new Date(),
      };

      // Add to state and save to DB
      set((s) => ({
        messages: [...s.messages, assistantMessage],
        streamingContent: "",
        isGenerating: false,
      }));

      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assistantMessage),
      });
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        // User stopped generation
        const currentContent = get().streamingContent;
        // Only save if we have some content
        if (currentContent && conversationId) {
          const assistantMessage: ChatMessage = {
            id: uuidv4(),
            conversationId,
            role: "assistant",
            content: currentContent,
            createdAt: new Date(),
          };

          set((s) => ({
            messages: [...s.messages, assistantMessage],
            streamingContent: "",
            isGenerating: false,
          }));

          await fetch("/api/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(assistantMessage),
          });
        } else {
          set({ isGenerating: false, streamingContent: "" });
        }
      } else {
        toast.error("Failed to send message");
        console.error("Chat error:", error);
        set({ streamingContent: "", isGenerating: false });
      }
    }

    abortController = null;
  },

  // Stop generation
  stopGeneration: () => {
    if (abortController) {
      abortController.abort();
    }
    set({ isGenerating: false });
  },
}));
