export default function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}><section className="card dialog-card" role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><h3>{title}</h3><button type="button" className="btn-outline btn-sm" onClick={onClose} aria-label="Close dialog">Close</button></div>{children}</section></div>;
}
