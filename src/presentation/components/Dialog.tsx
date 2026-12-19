import { useEffect, useId, useRef, type ReactElement, type ReactNode } from 'react';
import { CloseIcon } from '@/presentation/assets/UiIcons';
import { Button } from '@/presentation/components/Button';

export interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function Dialog({
  open,
  title,
  closeLabel,
  onClose,
  children,
}: DialogProps): ReactElement | null {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || dialog === null) {
      return undefined;
    }

    const handleCancel = (event: Event): void => {
      event.preventDefault();
      onClose();
    };

    const handleBackdropClick = (event: MouseEvent): void => {
      if (event.target === dialog) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[min(92vw,40rem)] max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-line-strong bg-paper p-0 text-ink shadow-xl"
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-line bg-surface px-6 py-4">
        <h2 id={titleId} className="pt-2 text-xl font-extrabold text-ink sm:text-2xl">
          {title}
        </h2>
        <Button variant="secondary" aria-label={closeLabel} onClick={onClose} className="px-3">
          <CloseIcon />
        </Button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
