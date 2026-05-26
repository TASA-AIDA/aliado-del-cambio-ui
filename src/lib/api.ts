import { Message, ChatResponse } from "@/types/chat";

/**
 * Cliente SSE para el backend de Aliado del Cambio.
 *
 * Lee el stream chunk a chunk, maneja distintos delimitadores (\r\n\r\n,
 * \n\n y casos de proxies que escapan los saltos como literal "\\n\\n"),
 * acumula el texto y notifica al callback con cada incremento.
 */

const splitEscapedEvents = (
  source: string
): { events: string[]; rest: string } => {
  const events: string[] = [];
  const marker = "\\n\\ndata:";
  let cursor = 0;

  while (true) {
    const start = source.indexOf("data:", cursor);
    if (start === -1) break;

    const next = source.indexOf(marker, start);
    if (next === -1) {
      return { events, rest: source.slice(start) };
    }

    events.push(source.slice(start, next));
    cursor = next + 4;
  }

  return { events, rest: source.slice(cursor) };
};

const splitEvents = (
  source: string
): { events: string[]; rest: string } => {
  if (source.includes("\r\n\r\n")) {
    const parts = source.split("\r\n\r\n");
    return { events: parts.slice(0, -1), rest: parts[parts.length - 1] ?? "" };
  }

  if (source.includes("\n\n")) {
    const parts = source.split("\n\n");
    return { events: parts.slice(0, -1), rest: parts[parts.length - 1] ?? "" };
  }

  if (source.includes("\\n\\ndata:")) {
    return splitEscapedEvents(source);
  }

  return { events: [], rest: source };
};

export const chatApi = {
  sendMessage: async (
    messages: Message[],
    onChunk: (chunk: ChatResponse) => void
  ): Promise<ChatResponse> => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      throw new Error(
        "Falta NEXT_PUBLIC_API_URL. Configurala en tu archivo .env.local."
      );
    }

    const response = await fetch(`${apiUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      throw new Error(`Chat request failed with status ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error("Failed to get response reader");

    const decoder = new TextDecoder();
    let accumulatedMessage = "";
    let buffer = "";
    let doneEmitted = false;

    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });

      const split = splitEvents(buffer);
      const events = [...split.events];
      buffer = split.rest;

      if (done && buffer.trimStart().startsWith("data:")) {
        events.push(buffer);
        buffer = "";
      }

      for (const event of events) {
        const lines = event.split(/\r?\n/);
        const normalizedLines = lines.length > 1 ? lines : [event];

        for (const line of normalizedLines) {
          if (!line.startsWith("data:")) continue;

          const jsonStr = line.slice(5).trimStart();
          try {
            const data = JSON.parse(jsonStr);

            if (data.status === "streaming" && data.content) {
              accumulatedMessage += data.content;
              onChunk({ content: accumulatedMessage, status: "streaming" });
            } else if (data.status === "done") {
              doneEmitted = true;
              onChunk({ content: accumulatedMessage, status: "done" });
              return { content: accumulatedMessage, status: "done" };
            } else if (data.status === "error") {
              doneEmitted = true;
              const error =
                typeof data.error === "string" ? data.error : "Unknown chat error";
              onChunk({ status: "error", error });
              return { status: "error", error };
            }
          } catch (e) {
            console.error("Failed to parse SSE chunk:", e);
          }
        }
      }

      if (done) break;
    }

    if (!doneEmitted && accumulatedMessage) {
      onChunk({ content: accumulatedMessage, status: "done" });
    }

    return { content: accumulatedMessage, status: "done" };
  },
};
