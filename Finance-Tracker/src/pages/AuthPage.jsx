import { Form, redirect, useActionData, useNavigation } from 'react-router-dom';

// set up a firebase project
const API_KEY = 'AIzaSyCrXliL3vFPDGrj7K3MiQIRVFhDua3w64U';

export default function AuthPage() {
  const data = useActionData();
  const navigation = useNavigation();

  const isSubmitting = navigation.state === 'submitting';
  const submittingMode = navigation.formData?.get('mode');

  return (
    <section>
      <h1>Family Financial Planner</h1>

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
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
          />
        </div>

        <button type="submit" name="mode" value="login" disabled={isSubmitting}>
          {isSubmitting && submittingMode === 'login' ? 'Logging in...' : 'Log in'}
        </button>
        <button type="submit" name="mode" value="signup" disabled={isSubmitting}>
          {isSubmitting && submittingMode === 'signup' ? 'Signing up...' : 'Sign up'}
        </button>
      </Form>
    </section>
  );
}

export async function action({ request }) {
  const data = await request.formData();
  const mode = data.get('mode') === 'signup' ? 'signUp' : 'signInWithPassword';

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
    throw new Response(JSON.stringify({ message: 'Could not authenticate user.' }), {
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
