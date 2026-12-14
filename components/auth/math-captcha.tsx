"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type MathCaptchaValue = { token: string; answer: string };

export function MathCaptcha({
  id,
  onChange
}: {
  id: string;
  onChange: (value: MathCaptchaValue) => void;
}) {
  const [question, setQuestion] = useState("");
  const [token, setToken] = useState("");
  const [answer, setAnswer] = useState("");
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const load = useCallback(async () => {
    setAnswer("");
    try {
      const response = await fetch("/api/auth/math-captcha", { cache: "no-store" });
      const body = await response.json();
      setQuestion(body.question ?? "");
      setToken(body.token ?? "");
      onChangeRef.current({ token: body.token ?? "", answer: "" });
    } catch {
      setQuestion("");
      setToken("");
      onChangeRef.current({ token: "", answer: "" });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="grid gap-2 rounded-lg border bg-secondary/40 p-3">
      <Label htmlFor={id} className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-primary" />
        Security question: What is {question || "…"}?
      </Label>
      <div className="flex gap-2">
        <Input
          id={id}
          value={answer}
          onChange={(event) => {
            const next = event.target.value.replace(/[^0-9-]/g, "");
            setAnswer(next);
            onChange({ token, answer: next });
          }}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Your answer"
          required
        />
        <Button type="button" variant="outline" size="icon" onClick={() => void load()} aria-label="New security question">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
