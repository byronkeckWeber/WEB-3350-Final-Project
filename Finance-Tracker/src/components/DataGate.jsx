//this shows simple error/loading data
export default function DataGate({ loading, error, children }) {
  if (loading) return <p role="status">Loading...</p>;
  return (
    <>
      {error && <p role="alert">Error: {error}</p>}
      {children}
    </>
  );
}
