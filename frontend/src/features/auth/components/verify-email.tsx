"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { FormAlert } from "@/components/shared/form-field";
import { LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { errorMessage } from "@/lib/api/errors";

import { useAuth } from "../auth-provider";
import type { MessageResponse } from "../types";

/** ACC-02: /verify-email?token=... sends the token once and shows the backend's answer. */
export function VerifyEmail({ token }: { token: string }) {
  const { refresh } = useAuth();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    api
      .post<MessageResponse>("/auth/verify-email", { token })
      .then(({ message }) => {
        setResult({ ok: true, message });
        void refresh();
      })
      .catch((error: unknown) => setResult({ ok: false, message: errorMessage(error) }));
  }, [token, refresh]);

  if (!result) return <LoadingState rows={1} label="Verifying your e-mail" />;

  return (
    <div className="flex flex-col gap-5">
      <FormAlert tone={result.ok ? "info" : "error"}>{result.message}</FormAlert>
      <Button asChild>
        <Link href={result.ok ? "/" : "/profile"}>{result.ok ? "Start planning" : "Go to your profile"}</Link>
      </Button>
    </div>
  );
}
