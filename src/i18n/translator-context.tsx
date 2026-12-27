"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createTranslator, type MessageTree, type Translator } from "./translator";

const MessagesContext = createContext<MessageTree | null>(null);

export function TranslatorProvider({
  messages,
  children,
}: {
  messages: MessageTree;
  children: ReactNode;
}) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}

export function useTranslator(namespace?: string): Translator {
  const messages = useContext(MessagesContext);
  if (!messages) throw new Error("useTranslator needs a TranslatorProvider");
  return useMemo(() => createTranslator(messages, namespace), [messages, namespace]);
}
