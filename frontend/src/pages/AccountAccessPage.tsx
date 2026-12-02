import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PasswordInput } from '../components/ui/PasswordInput';

interface AccountAccessPageProps {
  mode: 'login' | 'register';
}

function firebaseErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return 'Une erreur est survenue. Veuillez réessayer.';
  if (error.message.includes('auth/email-already-in-use')) return 'Cette adresse e-mail possède déjà un compte.';
  if (error.message.includes('auth/invalid-credential') || error.message.includes('auth/invalid-login-credentials')) {
    return 'Adresse e-mail ou mot de passe incorrect.';
  }
  if (error.message.includes('auth/weak-password')) return 'Choisissez un mot de passe d’au moins 6 caractères.';
  if (error.message.includes('auth/invalid-email')) return 'Saisissez une adresse e-mail valide.';
  if (error.message.includes('auth/too-many-requests')) return 'Trop de tentatives. Réessayez plus tard.';
  return error.message;
}

export function AccountAccessPage({ mode }: AccountAccessPageProps) {
  const { configured, signIn, signUp, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const continueAfterAuthentication = () => {
    const redirect = searchParams.get('redirect');
    navigate(redirect === 'checkout' ? '/?checkout=1' : redirect === 'messagerie' ? '/messagerie' : '/profil');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (isRegister && password !== passwordConfirmation) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    if (!configured) {
      setError('Firebase n’est pas configuré. Renseignez frontend/.env.local avant de vous connecter.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await signUp(name.trim(), email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }
      continueAfterAuthentication();
    } catch (submitError) {
      setError(firebaseErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setNotice('Un lien de réinitialisation a été envoyé si cette adresse est associée à un compte.');
    } catch (resetError) {
      setError(firebaseErrorMessage(resetError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container-custom min-h-[calc(100vh-9rem)] py-12 md:py-16">
      <div className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-dark-200 bg-white shadow-xl">
        <div className="h-2 bg-gradient-to-r from-primary-700 via-primary-500 to-amber-400" />
        <div className="p-7 sm:p-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-dark-500 hover:text-primary-700">
            <ArrowLeft size={16} /> Retour au site
          </Link>
          <div className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
            <UserRound size={23} />
          </div>
          <h1 className="mt-5 text-3xl font-bold text-dark-950">
            {isRegister ? 'Créer mon compte' : 'Connexion'}
          </h1>
          <p className="mt-2 text-sm leading-6 text-dark-500">
            {isRegister
              ? 'Créez un compte pour enregistrer vos commandes et retrouver votre profil.'
              : 'Connectez-vous pour passer une commande et consulter votre profil.'}
          </p>

          {!configured && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900" role="alert">
              Firebase n’est pas configuré. Renseignez les paramètres `VITE_FIREBASE_*` dans
              `frontend/.env.local` pour activer l’authentification.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isRegister && (
              <label className="block text-sm font-medium text-dark-700">
                Nom complet
                <input
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                />
              </label>
            )}
            <label className="block text-sm font-medium text-dark-700">
              Adresse e-mail
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
              />
            </label>
            <label className="block text-sm font-medium text-dark-700">
              Mot de passe
              <PasswordInput
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={6}
                value={password}
                onChange={setPassword}
                className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
              />
            </label>
            {isRegister && (
              <label className="block text-sm font-medium text-dark-700">
                Répéter le mot de passe
                <PasswordInput
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={passwordConfirmation}
                  onChange={setPasswordConfirmation}
                  className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
                />
              </label>
            )}

            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
            {notice && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-800" role="status">{notice}</p>}

            <button
              type="submit"
              disabled={
                submitting
                || !email.trim()
                || password.length < 6
                || (isRegister && (!name.trim() || password !== passwordConfirmation))
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-3.5 font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <KeyRound size={17} />
              {submitting ? 'Veuillez patienter…' : isRegister ? 'Créer mon compte' : 'Me connecter'}
            </button>
          </form>

          {!isRegister && (
            <button
              type="button"
              disabled={!configured || submitting}
              onClick={handlePasswordReset}
              className="mt-4 w-full text-center text-sm font-medium text-primary-700 hover:text-primary-900 disabled:opacity-50"
            >
              Mot de passe oublié ?
            </button>
          )}

          <p className="mt-7 border-t border-dark-100 pt-6 text-center text-sm text-dark-500">
            {isRegister ? 'Vous avez déjà un compte ?' : 'Pas encore de compte ?'}{' '}
            <Link
              to={isRegister ? '/connexion' : '/inscription'}
              className="font-semibold text-primary-700 hover:text-primary-900"
            >
              {isRegister ? 'Se connecter' : 'Créer un compte'}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
