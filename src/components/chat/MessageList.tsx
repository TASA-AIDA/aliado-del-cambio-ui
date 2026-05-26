import { useEffect, useRef } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { clsx } from "clsx";

import { Message } from "@/types/chat";

interface MessageListProps {
  messages: Message[];
  streamingMessage?: string;
  quickActions?: string[];
  onQuickAction?: (action: string) => void;
  quickActionsDisabled?: boolean;
}

export const MessageList = ({
  messages,
  streamingMessage,
  quickActions = [],
  onQuickAction,
  quickActionsDisabled = false,
}: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingMessage]);

  const isEmpty = messages.length === 0 && !streamingMessage;

  return (
    <div className="flex flex-col gap-4 py-2">
      {isEmpty && (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <p className="text-slate-900 text-base md:text-lg font-semibold mb-1">
              Hola, soy Aliado del Cambio.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Te acompano a planificar, comunicar y sostener procesos de
              gestion del cambio en tu equipo u organizacion. Cuentame que
              estas enfrentando y avanzamos paso a paso.
            </p>
          </div>

          {quickActions.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-3">
              {quickActions.map((action) => (
                <button
                  key={action}
                  type="button"
                  disabled={quickActionsDisabled}
                  onClick={() => onQuickAction?.(action)}
                  className="text-left rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm hover:border-brand hover:shadow-md hover:-translate-y-0.5 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {action}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {messages.map((message, index) => (
        <div
          key={index}
          className={clsx("flex", {
            "justify-end": message.role === "user",
            "justify-start": message.role === "assistant",
          })}
        >
          <div
            className={clsx("max-w-[85%] rounded-2xl px-4 py-3 shadow-sm", {
              "bg-brand text-white rounded-br-md": message.role === "user",
              "bg-white border border-slate-200 text-slate-800 rounded-bl-md":
                message.role === "assistant",
            })}
          >
            <div className="prose prose-sm max-w-none">
              <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>
            </div>
          </div>
        </div>
      ))}

      {streamingMessage && (
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-2xl rounded-bl-md px-4 py-3 bg-white border border-slate-200 text-slate-800 shadow-sm">
            <div className="prose prose-sm max-w-none">
              <Markdown remarkPlugins={[remarkGfm]}>{streamingMessage}</Markdown>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};
