export default function ConfirmDialog({ open, title = "Are you sure?", message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  if (!open) return null;
  return <div className="dialog-backdrop" role="presentation"><section className="card dialog-card" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title"><h3 id="confirm-title">{title}</h3><p>{message}</p><div className="form-actions"><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button><button type="button" className="btn-primary" onClick={onConfirm}>{confirmLabel}</button></div></section></div>;
}
