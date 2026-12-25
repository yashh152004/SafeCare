import type { ReactNode } from 'react';
import { CloseIcon } from './Icons';
import { Button } from './Button';

export interface ModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({ isOpen, title, onClose, footer, children }: ModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="sc-modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="sc-modal">
        <div className="sc-modal__header">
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
