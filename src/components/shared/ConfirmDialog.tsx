"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <DialogFooter className="justify-end space-x-2">
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

ConfirmDialog.displayName = "ConfirmDialog";

export { ConfirmDialog };

// Hook for simple confirmation usage
export function useConfirm({
  title = "Confirm action",
  description,
  onConfirm,
  onCancel,
}: {
  title?: string;
  description?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}) {
  const [isOpen, setIsOpen] = React.useState(false);

  const confirm = React.useCallback(() => {
    setIsOpen(true);
  }, [setIsOpen]);

  const handleConfirm = React.useCallback(() => {
    onConfirm();
    setIsOpen(false);
  }, [onConfirm, setIsOpen]);

  const handleCancel = React.useCallback(() => {
    onCancel?.();
    setIsOpen(false);
  }, [onCancel, setIsOpen]);

  return {
    confirm,
    isOpen,
    onOpenChange: setIsOpen,
    handleConfirm,
    handleCancel,
  };
}