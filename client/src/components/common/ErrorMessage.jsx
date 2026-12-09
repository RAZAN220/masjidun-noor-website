export default function ErrorMessage({ message = 'Content could not be loaded.' }) {
  return <div className="error-state" role="alert">{message}</div>;
}
