"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Trash2, AlertTriangle } from "lucide-react";

export default function ConfirmDeleteDialog({
  open,
  onOpenChange,
  title = "Delete Coursework Task",
  description = "This action cannot be undone. The task will be permanently removed from the platform.",
  itemName = "",
  isDeleting = false,
  onConfirm,
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !isDeleting && onOpenChange(next)}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader className="space-y-3">
          <div className="size-11 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              {description}
            </DialogDescription>
          </div>
        </DialogHeader>

        {itemName && (
          <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs">
            <span className="text-muted-foreground">Selected task: </span>
            <span className="font-semibold text-foreground">{itemName}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
            className="rounded-xl h-9 px-4 text-xs font-semibold"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={onConfirm}
            className="rounded-xl h-9 px-4 text-xs font-semibold gap-1.5"
          >
            {isDeleting ? <Spinner /> : <Trash2 className="size-3.5" />}
            <span>{isDeleting ? "Deleting..." : "Delete Task"}</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
