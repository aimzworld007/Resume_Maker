"use client";

import { createContext, useContext } from "react";
import type { ResumeBuilderState } from "@/components/builder/use-resume-builder";

/** Shares the builder's state and actions with its step components. */
export const BuilderContext = createContext<ResumeBuilderState | null>(null);

export function useBuilder() {
  const value = useContext(BuilderContext);
  if (!value) throw new Error("useBuilder must be used inside ResumeBuilder");
  return value;
}
