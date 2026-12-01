import {
  Form,
  Link,
  redirect,
  useActionData,
  useSearchParams,
  useNavigation,
} from 'react-router-dom';

// set up a firebase project
const API_KEY = 'AIzaSyCrXliL3vFPDGrj7K3MiQIRVFhDua3w64U';

export default function AuthPage() {
  const data = useActionData();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();

  const isLogin = searchParams.get('mode') !== 'signup';
  const isSubmitting = navigation.state === 'submitting';

  return (
    <>
      <section>
        <h1>{isLogin ? 'Log in' : 'Create account'}</h1>

        {data?.error && <p role="alert">{data.error}</p>}

        <Form method="post">
          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-muted">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
            />
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : isLogin ? 'Log in' : 'Sign up'}
          </button>
        </Form>

        <div>
          {isLogin ? (
            <Link to="?mode=signup">Sign up</Link>
          ) : (
            <Link to="?mode=login">Log in</Link>
          )}
        </div>
      </section>
    </>
  );
}

export async function action({ request }) {
  const searchParams = new URL(request.url).searchParams;
  const mode =
    searchParams.get('mode') === 'signup' ? 'signUp' : 'signInWithPassword';

  const data = await request.formData();
  const authData = {
    email: data.get('email'),
    password: data.get('password'),
    returnSecureToken: true,
  };

  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:${mode}?key=${API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(authData),
    },
  );

  if (
    response.status === 401 ||
    response.status === 422 ||
    response.status === 500 ||
    response.status === 400
  ) {
    const errorData = await response.json();
    return {
      error: errorData.error?.message,
    };
  }

  if (!response.ok) {
    throw new Response(JSON.stringify({ message: 'Could no authenticate user.' }), {
      status: 500,
    });
  }

  const responseData = await response.json();
  const token = responseData.idToken;
  localStorage.setItem('token', token);

  const expiration = new Date();
  const expiresInSeconds = parseInt(responseData.expiresIn, 10) || 3600;
  expiration.setSeconds(expiration.getSeconds() + expiresInSeconds);

  localStorage.setItem('expiration', expiration.toISOString());

  return redirect('/');
}
