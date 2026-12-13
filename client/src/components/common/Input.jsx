export default function Input({ label, id, error, ...props }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={error ? "input input-error" : "input"}
        aria-invalid={!!error}
        {...props}
      />
      {error && <span className="error-text">{error}</span>}
    </div>
  );
}