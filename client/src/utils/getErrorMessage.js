export default function getErrorMessage(err) {
  return (
    err.response?.data?.message ||
    (err.request
      ? "Cannot reach the server. Is it running?"
      : "Something went wrong. Please try again.")
  );
}
