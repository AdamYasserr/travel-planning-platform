"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** ACC-06: shown one minute before the inactivity sign-out. */
export function IdleWarningDialog({
  open,
  secondsLeft,
  onStay,
  onSignOut,
}: {
  open: boolean;
  secondsLeft: number;
  onStay: () => void;
  onSignOut: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={(next) => (next ? undefined : onStay())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-title font-semibold">Are you still there?</AlertDialogTitle>
          <AlertDialogDescription className="text-body text-ink-muted">
            You have been inactive for a while. For your security we will sign you out in{" "}
            <span className="tabular font-semibold text-ink">{secondsLeft} s</span>. If you are signed out, log in again
            and you will come back to this page.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onSignOut}>Sign out now</AlertDialogCancel>
          <AlertDialogAction onClick={onStay}>Stay signed in</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
