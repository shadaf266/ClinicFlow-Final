export default function Button({ children, loading = false, ...props }) {
  return (
    <button className="btn" disabled={loading} {...props}>
      {loading ? "Please wait..." : children}
    </button>
  );
}