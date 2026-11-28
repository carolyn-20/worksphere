'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError, setTokens } from '@/lib/api';
import { loginSchema, registerSchema } from '@/lib/schemas';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError('');
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = (mode === 'login' ? loginSchema : registerSchema).safeParse(data);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map(i => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const t = await api(mode === 'login' ? '/auth/login' : '/auth/register', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setTokens(t.access_token, t.refresh_token);
      router.replace('/projects');
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Unable to connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const field = (name: string, label: string, type = 'text', autoComplete?: string) => (
    <label className="block text-sm font-medium text-slate-700" htmlFor={name}>
      {label}
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
      />
      {errors[name] && <span id={`${name}-error`} role="alert" className="mt-1 block text-xs text-rose-600">{errors[name]}</span>}
    </label>
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 px-4 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center">
        <section className="grid w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-2">
          <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-10 text-white md:flex">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/20">
                <span className="h-2 w-2 rounded-full bg-emerald-300" /> WorkSphere
              </div>
              <h2 className="mt-12 text-4xl font-bold leading-tight">Make work<br />flow together.</h2>
              <p className="mt-4 max-w-sm text-indigo-100">Plan projects, bring your team together, and keep every task moving.</p>
            </div>
            <p className="text-sm text-indigo-100/80">One workspace. Clear priorities. Better teamwork.</p>
          </div>
          <div className="p-7 sm:p-10">
            <div className="mb-8 md:hidden">
              <div className="text-xl font-bold text-indigo-700">WorkSphere</div>
              <p className="mt-1 text-sm text-slate-500">Your team workspace</p>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{mode === 'login' ? 'Welcome back' : 'Create your workspace'}</h1>
            <p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Sign in to continue to your projects.' : 'Set up your organization and account to get started.'}</p>
            <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
              {mode === 'register' && <>{field('org_name', 'Organization name')}{field('name', 'Your name', 'text', 'name')}</>}
              {field('email', 'Email address', 'email', 'email')}
              {field('password', 'Password', 'password', mode === 'login' ? 'current-password' : 'new-password')}
              {formError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{formError}</div>}
              <button disabled={busy} className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60">
                {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>
            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
              {mode === 'login' ? "New to WorkSphere? " : 'Already have an account? '}
              <button type="button" className="font-semibold text-indigo-700 hover:text-indigo-900" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErrors({}); setFormError(''); }}>
                {mode === 'login' ? 'Create an account' : 'Sign in'}
              </button>
            </div>
            <p className="mt-5 text-center text-xs text-slate-400">Secure access to your team workspace</p>
          </div>
        </section>
      </div>
    </main>
  );
}
