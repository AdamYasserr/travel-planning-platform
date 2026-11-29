"use client";

import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";

import { FormAlert } from "./form-field";

interface ConfirmDialogProps {
  /** Short question naming the thing: "Cancel booking TPX-4821?" */
  title: string;
  description?: ReactNode;
  /** Verb-first: "Cancel booking", "Delete post". */
  confirmLabel: string;
  cancelLabel?: string;
  /** Warning styling for destructive actions (default true). */
  destructive?: boolean;
  /** May be async. A thrown error is shown inside the dialog (the backend's message) and the dialog stays open. */
  onConfirm: () => unknown;
  /** Uncontrolled use: the element that opens the dialog. */
  trigger?: ReactNode;
  /** Controlled use. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** GEN-03: every delete/cancel goes through this dialog. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = "Keep it",
  destructive = true,
  onConfirm,
  trigger,
  open,
  onOpenChange,
}: ConfirmDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOpen = open ?? internalOpen;

  const setOpen = (next: boolean) => {
    if (pending) return;
    if (!next) setError(null);
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      setPending(false);
      setInternalOpen(false);
      onOpenChange?.(false);
    } catch (e) {
      setError(errorMessage(e));
      setPending(false);
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={setOpen}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-title font-semibold">{title}</AlertDialogTitle>
          {description ? (
            <AlertDialogDescription className="text-body text-ink-muted">{description}</AlertDialogDescription>
          ) : null}
        </AlertDialogHeader>
        <FormAlert>{error}</FormAlert>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <Button variant={destructive ? "destructive" : "default"} onClick={confirm} disabled={pending} aria-busy={pending}>
            {pending ? "Working…" : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
