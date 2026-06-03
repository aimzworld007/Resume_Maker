import { get } from "@vercel/edge-config";
import { cache } from "react";
import { z } from "zod";

const featuresSchema = z
  .object({
    ats: z.boolean().optional(),
    coverLetters: z.boolean().optional(),
    guestDrafts: z.boolean().optional(),
    autoImportDrafts: z.boolean().optional()
  })
  .default({});

const limitsSchema = z
  .object({
    guestDrafts: z.number().int().min(1).max(20).optional(),
    freeAtsReports: z.number().int().min(0).max(50).optional(),
    freeCoverLetters: z.number().int().min(0).max(50).optional(),
    autosaveDebounceMs: z.number().int().min(250).max(5000).optional()
  })
  .default({});

const aiSchema = z
  .object({
    resumeModel: z.string().trim().min(1).optional(),
    premiumModel: z.string().trim().min(1).optional()
  })
  .default({});

export type RuntimeConfig = {
  features: {
    ats: boolean;
    coverLetters: boolean;
    guestDrafts: boolean;
    autoImportDrafts: boolean;
  };
  limits: {
    guestDrafts: number;
    freeAtsReports: number;
    freeCoverLetters: number;
    autosaveDebounceMs: number;
  };
  ai: {
    resumeModel: string;
    premiumModel: string;
  };
};

export const defaultRuntimeConfig: RuntimeConfig = {
  features: {
    ats: true,
    coverLetters: true,
    guestDrafts: true,
    autoImportDrafts: true
  },
  limits: {
    guestDrafts: 5,
    freeAtsReports: 1,
    freeCoverLetters: 1,
    autosaveDebounceMs: 800
  },
  ai: {
    resumeModel: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    premiumModel: process.env.OPENAI_MODEL ?? "gpt-4o-mini"
  }
};

async function readConfigItem<T>(key: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  if (!process.env.EDGE_CONFIG) return fallback;

  try {
    const value = await get(key);
    const parsed = schema.safeParse(value ?? {});
    return parsed.success ? parsed.data : fallback;
  } catch (error) {
    console.warn(`Unable to read Edge Config item "${key}". Falling back to defaults.`, error);
    return fallback;
  }
}

export const getRuntimeConfig = cache(async (): Promise<RuntimeConfig> => {
  const [features, limits, ai] = await Promise.all([
    readConfigItem("features", featuresSchema, {}),
    readConfigItem("limits", limitsSchema, {}),
    readConfigItem("ai", aiSchema, {})
  ]);

  return {
    features: { ...defaultRuntimeConfig.features, ...features },
    limits: { ...defaultRuntimeConfig.limits, ...limits },
    ai: { ...defaultRuntimeConfig.ai, ...ai }
  };
});

export async function getFeatureFlags() {
  return (await getRuntimeConfig()).features;
}

export async function getUsageLimits() {
  return (await getRuntimeConfig()).limits;
}

export async function getAiSettings() {
  return (await getRuntimeConfig()).ai;
}
