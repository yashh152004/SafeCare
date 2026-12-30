import { createPortal } from 'react-dom';
import { Button } from '@/components/common';

/** A short message at the bottom of the screen with a way to take the action back. */
export function UndoToast({ message, onUndo }: { message: string; onUndo: () => void }) {
  return createPortal(
    <div className="sc-toast" role="status">
      <span>{message}</span>
      <Button variant="secondary" size="sm" onClick={onUndo}>
        Undo
      </Button>
    </div>,
    document.body
  );
}
