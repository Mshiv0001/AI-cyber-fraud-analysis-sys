import React, { useEffect, useRef } from 'react';

/**
 * Native <dialog> wrapper using showModal() for top-layer rendering,
 * Escape dismissal, focus return, overscroll containment, and light-dismiss.
 */
export default function NativeDialog({
  isOpen,
  onClose,
  labelledBy,
  label,
  lightDismiss = true,
  className = '',
  children,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Progressive enhancement fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen || !lightDismiss) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [isOpen, lightDismiss]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      className={`fg-native-dialog ${className}`.trim()}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onClose={handleClose}
      {...({ closedby: lightDismiss ? 'any' : 'closerequest' })}
    >
      {children}
    </dialog>
  );
}
