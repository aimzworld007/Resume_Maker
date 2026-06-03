"use client";

import { ResumeData, ResumeLayout } from "@/types/resume";

export type LocalResumeDraft = {
  localId: string;
  serverId?: string | null;
  title: string;
  templateId?: string | null;
  layout: ResumeLayout;
  data: ResumeData;
  updatedAt: string;
  lastSyncedAt?: string | null;
  syncStatus: "local" | "synced" | "error";
};

const storageKey = "resume-maker:drafts:v1";
const activeDraftKey = "resume-maker:active-draft:v1";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function createLocalId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function readLocalDrafts(): LocalResumeDraft[] {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const drafts = JSON.parse(raw);
    return Array.isArray(drafts) ? drafts : [];
  } catch {
    return [];
  }
}

function writeLocalDrafts(drafts: LocalResumeDraft[]) {
  if (!canUseStorage()) return false;

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(drafts));
    return true;
  } catch {
    return false;
  }
}

export function getActiveDraftId() {
  if (!canUseStorage()) return null;
  return window.localStorage.getItem(activeDraftKey);
}

export function setActiveDraftId(localId: string) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(activeDraftKey, localId);
}

export function getActiveDraft() {
  const localId = getActiveDraftId();
  if (!localId) return null;
  return readLocalDrafts().find((draft) => draft.localId === localId) ?? null;
}

export function upsertLocalDraft(
  input: Omit<LocalResumeDraft, "localId" | "updatedAt" | "syncStatus"> & {
    localId?: string;
    updatedAt?: string;
    syncStatus?: LocalResumeDraft["syncStatus"];
  },
  maxDrafts = 5
) {
  const now = input.updatedAt ?? new Date().toISOString();
  const localId = input.localId ?? createLocalId();
  const drafts = readLocalDrafts().filter((draft) => draft.localId !== localId);
  const draft: LocalResumeDraft = {
    ...input,
    localId,
    updatedAt: now,
    syncStatus: input.syncStatus ?? "local"
  };
  const next = [draft, ...drafts]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .slice(0, maxDrafts);

  const ok = writeLocalDrafts(next);
  if (ok) setActiveDraftId(localId);
  return ok ? draft : null;
}

export async function importLocalDrafts() {
  const drafts = readLocalDrafts().filter((draft) => draft.syncStatus !== "synced" || !draft.serverId);
  if (!drafts.length) return { imported: [], skipped: [] };

  const response = await fetch("/api/resumes/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      drafts: drafts.map(({ localId, serverId, title, templateId, layout, data, updatedAt }) => ({
        localId,
        serverId,
        title,
        templateId,
        layout,
        data,
        updatedAt
      }))
    })
  });

  if (!response.ok) {
    return { imported: [], skipped: [], error: "Unable to import local drafts." };
  }

  const body = await response.json();
  const imported = Array.isArray(body.imported) ? body.imported : [];
  const existing = readLocalDrafts();
  const synced = existing.map((draft) => {
    const match = imported.find((item: { localId: string }) => item.localId === draft.localId);
    if (!match) return draft;

    return {
      ...draft,
      serverId: match.serverId,
      syncStatus: "synced" as const,
      lastSyncedAt: new Date().toISOString()
    };
  });

  writeLocalDrafts(synced);
  return body;
}
