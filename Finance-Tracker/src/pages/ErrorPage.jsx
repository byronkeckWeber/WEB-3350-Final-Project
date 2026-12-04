import { Link, useRouteError } from 'react-router-dom';

export default function ErrorPage() {
  const error = useRouteError();
  return (
    <main>
      <h1>Something went wrong</h1>
      <p>{error?.statusText || error?.message || 'An unexpected error occurred.'}</p>
      <Link to="/">Back to dashboard</Link>
    </main>
  );
}
