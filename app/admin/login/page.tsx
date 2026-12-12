import { signIn } from '../actions';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const messages: Record<string, string> = {
    credentials: 'The email or password is incorrect.', access: 'This account has not been added as a Levine Properties admin.',
    network: 'Supabase could not be reached. Please try again.',
  };
  return <main className="admin-shell admin-login">
    <p className="eyebrow">Levine Properties</p><h1>Admin sign in</h1>
    <p>Use the email and password for your authorised Supabase account.</p>
    {error && <p className="admin-alert" role="alert">{messages[error] ?? 'Please sign in again.'}</p>}
    <form action={signIn} className="admin-form">
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="admin-button" type="submit">Sign in</button>
    </form>
  </main>;
}
