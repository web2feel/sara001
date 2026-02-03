"use client";

import * as React from "react";
import { Header } from "@/components/layout/header";
import { toast } from "sonner";
import { ChatSidebar } from "@/components/chat/chat-sidebar";
import { ChatContainer } from "@/components/chat/chat-container";
import { useChatStore } from "@/lib/store";

export default function Home() {
  const {
    conversations,
    currentConversationId,
    messages,
    models,
    selectedModel,
    isGenerating,
    streamingContent,
    isSidebarOpen,
    setConversations,
    setModels,
    setSelectedModel,
    setUser,
    startNewChat,
    deleteConversation,
    loadConversation,
    sendMessage,
    stopGeneration,
    toggleSidebar,
  } = useChatStore();

  // Load conversations, models, and user on mount
  React.useEffect(() => {
    const loadData = async () => {
      try {
        // Load conversations
        const conversationsRes = await fetch("/api/conversations");
        if (conversationsRes.ok) {
          const data = await conversationsRes.json();
          setConversations(
            data.map((c: { id: string; title: string; model: string; createdAt: string; updatedAt: string }) => ({
              ...c,
              createdAt: new Date(c.createdAt),
              updatedAt: new Date(c.updatedAt),
            }))
          );
        }

        // Load models
        const modelsRes = await fetch("/api/models");
        if (modelsRes.ok) {
          const modelsData = await modelsRes.json();
          setModels(modelsData);
          if (modelsData.length > 0 && !selectedModel) {
            setSelectedModel(modelsData[0].id);
          }
        }

        // Load user info
        const userRes = await fetch("/api/user");
        if (userRes.ok) {
          const userData = await userRes.json();
          setUser(userData);
        }
      } catch (error) {
        console.error("Failed to load initial data:", error);
        toast.error("Failed to load application data. Please refresh the page.");
      }
    };

    loadData();
  }, [setConversations, setModels, setSelectedModel, setUser, selectedModel]);

  const handleNewChat = () => {
    startNewChat();
  };

  const handleSelectConversation = async (id: string) => {
    await loadConversation(id);
  };

  const handleDeleteConversation = async (id: string) => {
    await deleteConversation(id);
  };

  const handleSendMessage = async (content: string) => {
    await sendMessage(content);
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header isSidebarOpen={isSidebarOpen} onToggleSidebar={toggleSidebar} />

      <div className="flex flex-1 overflow-hidden">
        <ChatSidebar
          conversations={conversations}
          currentConversationId={currentConversationId}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
          isOpen={isSidebarOpen}
        />

        <ChatContainer
          messages={messages}
          models={models}
          selectedModel={selectedModel}
          onModelChange={handleModelChange}
          onSendMessage={handleSendMessage}
          onStopGeneration={stopGeneration}
          isGenerating={isGenerating}
          streamingContent={streamingContent}
        />
      </div>
    </div>
  );
}
