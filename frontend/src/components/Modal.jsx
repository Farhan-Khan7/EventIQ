import { useEffect } from 'react';
import Button from './Button.jsx';

function Modal({ isOpen, title, children, onConfirm, onCancel, confirmText = 'Confirm', cancelText = 'Cancel', submitting = false }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && onCancel) onCancel();
    }
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && onCancel) onCancel();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className="glass-panel w-full max-w-lg rounded-2xl p-6">
        <h2 id="modal-title" className="mb-3 text-2xl font-bold text-[var(--text-primary)]">{title}</h2>
        <div className="mb-6 text-[var(--text-secondary)]">{children}</div>
        <div className="flex justify-end gap-3">
          {onCancel && <Button variant="secondary" onClick={onCancel}>{cancelText}</Button>}
          {onConfirm && <Button onClick={onConfirm} disabled={submitting}>{submitting ? 'Please wait…' : confirmText}</Button>}
        </div>
      </section>
    </div>
  );
}

export default Modal;
