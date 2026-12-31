import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { CloseIcon } from './Icons';
import { Button } from './Button';

export interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

interface CloseWatcherLike {
  onclose: (() => void) | null;
  destroy: () => void;
}

export function Modal({ isOpen, title, onClose, footer, children }: ModalProps) {
  const sheet = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<number | null>(null);
  const close = useRef(onClose);
  close.current = onClose;

  // Esc on a keyboard, or the Back gesture on Android, closes the pop-up
  useEffect(() => {
    if (!isOpen) return undefined;
    const Watcher = (window as { CloseWatcher?: new () => CloseWatcherLike }).CloseWatcher;
    if (Watcher) {
      const watcher = new Watcher();
      watcher.onclose = () => close.current();
      return () => watcher.destroy();
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  // On phones the pop-up is a bottom sheet: pull its title down to close it.
  // It follows the finger, and can be caught again while it slides back.
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    const onButton = (event.target as HTMLElement).closest('button');
    if (onButton || event.pointerType !== 'touch' || window.innerWidth > 640 || !sheet.current) return;
    dragFrom.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
    sheet.current.style.animation = 'none';
    sheet.current.style.transition = 'none';
  };

  const drag = (event: PointerEvent) => {
    if (dragFrom.current === null || !sheet.current) return;
    sheet.current.style.transform = `translateY(${Math.max(0, event.clientY - dragFrom.current)}px)`;
  };

  const endDrag = (event: PointerEvent) => {
    if (dragFrom.current === null || !sheet.current) return;
    const distance = event.clientY - dragFrom.current;
    dragFrom.current = null;
    if (event.type === 'pointerup' && distance > 100) {
      onClose();
      return;
    }
    sheet.current.style.transition = 'transform var(--transition-base)';
    sheet.current.style.transform = '';
  };

  return (
    <div className="sc-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sc-modal" ref={sheet}>
        <div
          className="sc-modal__header"
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <h3 className="sc-card__title">{title}</h3>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close modal">
            <CloseIcon size={16} />
          </Button>
        </div>
        <div className="sc-modal__body">{children}</div>
        {footer && <div className="sc-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}
