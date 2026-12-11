"use client";

import { useCallback, useEffect, useState } from "react";
import type { AIChatMessage } from "@/types/warcoffe";

const CHAT_MESSAGES_STORAGE_KEY = "warcoffe13:ai-chat:messages:v1";
const CHAT_MONTH_STORAGE_KEY = "warcoffe13:ai-chat:month:v1";
const MAX_PERSISTED_MESSAGES = 100;
const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

type ChatRole = AIChatMessage["role"];
type ChatPeriodMode = NonNullable<AIChatMessage["metadata"]>["period_mode"];
type ChatPeriodSource = NonNullable<
  AIChatMessage["metadata"]
>["period_source"];

function isValidMonthKey(value: unknown): value is string {
  return typeof value === "string" && MONTH_KEY_PATTERN.test(value);
}

function isPeriodMode(value: unknown): value is NonNullable<ChatPeriodMode> {
  return value === "single" || value === "range" || value === "compare";
}

function isPeriodSource(
  value: unknown
): value is NonNullable<ChatPeriodSource> {
  return (
    value === "explicit" ||
    value === "relative" ||
    value === "sticky" ||
    value === "default"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isChatRole(value: unknown): value is ChatRole {
  return value === "user" || value === "assistant" || value === "system";
}

function sanitizeMessage(value: unknown): AIChatMessage | null {
  if (!isRecord(value) || !isChatRole(value.role)) return null;
  if (typeof value.content !== "string") return null;

  const id =
    typeof value.id === "string" && value.id.length > 0
      ? value.id
      : `msg-restored-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const createdAt =
    typeof value.created_at === "string" && value.created_at.length > 0
      ? value.created_at
      : new Date().toISOString();

  const message: AIChatMessage = {
    id,
    role: value.role,
    content: value.content,
    created_at: createdAt,
  };

  if (typeof value.is_error === "boolean") {
    message.is_error = value.is_error;
  }

  if (isRecord(value.metadata)) {
    const metadata: NonNullable<AIChatMessage["metadata"]> = {};
    if (typeof value.metadata.endpoint === "string") {
      metadata.endpoint = value.metadata.endpoint;
    }
    if (typeof value.metadata.service_status === "string") {
      metadata.service_status = value.metadata.service_status;
    }
    if (isValidMonthKey(value.metadata.period_month)) {
      metadata.period_month = value.metadata.period_month;
    }
    if (Array.isArray(value.metadata.period_months)) {
      const months = value.metadata.period_months.filter(isValidMonthKey);
      if (months.length > 0) {
        metadata.period_months = Array.from(new Set(months)).sort();
        if (!metadata.period_month) {
          metadata.period_month =
            metadata.period_months[metadata.period_months.length - 1];
        }
      }
    }
    if (isPeriodMode(value.metadata.period_mode)) {
      metadata.period_mode = value.metadata.period_mode;
    }
    if (isPeriodSource(value.metadata.period_source)) {
      metadata.period_source = value.metadata.period_source;
    }
    if (typeof value.metadata.period_assumed === "boolean") {
      metadata.period_assumed = value.metadata.period_assumed;
    }
    if (typeof value.metadata.period_label === "string") {
      metadata.period_label = value.metadata.period_label;
    }
    if (Object.keys(metadata).length > 0) {
      message.metadata = metadata;
    }
  }

  return message;
}

function parseStoredMessages(raw: string | null): AIChatMessage[] | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const messages: AIChatMessage[] = [];
    for (const entry of parsed) {
      const message = sanitizeMessage(entry);
      if (!message) return null;
      messages.push(message);
    }

    return messages.slice(-MAX_PERSISTED_MESSAGES);
  } catch {
    return null;
  }
}

function persistMessages(messages: AIChatMessage[]): void {
  if (typeof window === "undefined") return;

  try {
    if (messages.length === 0) {
      window.sessionStorage.removeItem(CHAT_MESSAGES_STORAGE_KEY);
      return;
    }

    // Indikator loading adalah state terpisah dan tidak pernah masuk ke
    // messages, sehingga tidak ada pesan loading yang ikut tersimpan.
    const payload = messages.slice(-MAX_PERSISTED_MESSAGES);
    window.sessionStorage.setItem(
      CHAT_MESSAGES_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Storage bisa tidak tersedia atau penuh; riwayat tetap hidup di memori.
  }
}

/**
 * Hapus pilihan bulan lama dari versi halaman yang masih memakai selector.
 * Pemanggilan aman meskipun key sudah tidak ada.
 */
export function clearPersistedMonthSelection(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(CHAT_MONTH_STORAGE_KEY);
  } catch {
    // Pembersihan bersifat best-effort.
  }
}

/**
 * Menghapus riwayat chat dan bulan analisis, dipakai saat logout.
 */
export function clearAiChatSessionStorage(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(CHAT_MESSAGES_STORAGE_KEY);
    window.sessionStorage.removeItem(CHAT_MONTH_STORAGE_KEY);
  } catch {
    // Storage bisa tidak tersedia; logout tetap dilanjutkan.
  }
}

export function usePersistentChatHistory() {
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    try {
      const raw =
        typeof window === "undefined"
          ? null
          : window.sessionStorage.getItem(CHAT_MESSAGES_STORAGE_KEY);
      const restored = parseStoredMessages(raw);
      if (active) {
        setMessages(restored ?? []);
      }
    } catch {
      if (active) {
        setMessages([]);
      }
    } finally {
      if (active) {
        setHydrated(true);
      }
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persistMessages(messages);
  }, [messages, hydrated]);

  const clearMessages = useCallback(() => {
    setMessages([]);

    if (typeof window === "undefined") return;

    try {
      window.sessionStorage.removeItem(CHAT_MESSAGES_STORAGE_KEY);
    } catch {
      // Storage bisa tidak tersedia; state tetap sudah dikosongkan.
    }
  }, []);

  return { messages, setMessages, clearMessages, hydrated };
}
