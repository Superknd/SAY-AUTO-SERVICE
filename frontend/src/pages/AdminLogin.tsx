import React, { useState } from 'react';
import { KeyRound, LockKeyhole } from 'lucide-react';
import { PasswordInput } from '../components/ui/PasswordInput';
import { loginAdmin } from '../lib/adminApi';

export function AdminLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      onLogin(await loginAdmin(email.trim(), password));
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'La connexion a échoué.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="h-2 bg-gradient-to-r from-blue-950 via-blue-700 to-amber-400" />
        <form className="space-y-5 p-7 sm:p-9" onSubmit={submit}>
          <div className="flex items-center gap-4">
            <img className="h-16 w-24 rounded bg-slate-950 object-contain" src="/images/logo/logo.png" alt="SAY AUTO SERVICE" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-700">Espace sécurisé</p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">Administration</h1>
            </div>
          </div>
          <p className="text-sm leading-6 text-slate-600">Connectez-vous pour gérer les commandes et éditer les factures.</p>
          <label className="block text-sm font-medium text-slate-700">
            Adresse e-mail
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Mot de passe
            <PasswordInput
              autoComplete="current-password"
              required
              value={password}
              onChange={setPassword}
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <button
            disabled={submitting || !email.trim() || !password}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? <LockKeyhole size={17} /> : <KeyRound size={17} />}
            {submitting ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>
      </section>
    </main>
  );
}
