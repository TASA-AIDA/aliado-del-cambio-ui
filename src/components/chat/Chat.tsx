"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";
import { chatApi } from "@/lib/api";
import { Message } from "@/types/chat";

const QUICK_ACTIONS = [
  "Tengo un proyecto y quiero evaluar qué tipo de cambio implica",
  "Vamos a implementar un nuevo sistema en mi área",
  "Quiero saber si mi iniciativa necesita gestión del cambio",
  "Necesito diagnosticar un cambio que ya está en marcha",
];

export const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSendMessage = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const newMessage: Message = { role: "user", content: trimmed };
    const nextMessages = [...messages, newMessage];

    try {
      setIsLoading(true);
      setErrorMessage(null);
      setMessages(nextMessages);
      setStreamingMessage("");

      await chatApi.sendMessage(nextMessages, (chunk) => {
        if (chunk.status === "streaming" && chunk.content) {
          setStreamingMessage(chunk.content);
        } else if (chunk.status === "done" && chunk.content) {
          const assistantMessage: Message = {
            role: "assistant",
            content: chunk.content,
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setStreamingMessage("");
        } else if (chunk.status === "error") {
          setStreamingMessage("");
          setErrorMessage(
            chunk.error ?? "Ocurrio un error al procesar tu mensaje."
          );
        }
      });
    } catch (error) {
      console.error("Error sending message:", error);
      setErrorMessage(
        "No se pudo conectar con el servidor. Intenta nuevamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setStreamingMessage("");
    setErrorMessage(null);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="flex items-center justify-between gap-3 px-4 md:px-8 lg:px-32 py-3 bg-brand text-white shadow-sm shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/Logo.png"
            alt="Aliado del Cambio"
            className="h-9 w-9 shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-base md:text-lg font-semibold truncate">
              Aliado del Cambio
            </h1>
            <p className="text-xs text-blue-100/90 truncate">
              Asistente de gestion del cambio
            </p>
          </div>
        </div>

        <button
          onClick={handleResetChat}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs md:text-sm hover:bg-white/15 transition shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar
        </button>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 lg:px-32 py-4">
        <div className="max-w-3xl mx-auto">
          <MessageList
            messages={messages}
            streamingMessage={streamingMessage}
            quickActions={QUICK_ACTIONS}
            onQuickAction={handleSendMessage}
            quickActionsDisabled={isLoading}
          />
        </div>
      </div>

      <div className="border-t border-slate-200 bg-white shrink-0">
        <div className="max-w-3xl mx-auto px-4 md:px-8 lg:px-0 py-3">
          {errorMessage && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </div>
          )}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};
