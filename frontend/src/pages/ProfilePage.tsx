import React, { FormEvent, useEffect, useState } from 'react';
import { LogOut, Save, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { updateProfile } from '@firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest, CustomerOrder, CustomerProfile } from '../lib/api';
import { formatPrice } from '../utils';

const emptyProfile = (name: string, email: string): CustomerProfile => ({
  id: 0,
  name,
  email,
  phone: '',
  city: '',
  address: '',
});

const paymentLabels: Record<string, string> = {
  card: 'Carte bancaire',
  moov_money: 'Moov Money',
  orange_money: 'Orange Money',
  telecel_money: 'Telecel Money',
};

const statusLabels: Record<string, string> = {
  pending_review: 'En attente de confirmation',
};

export function ProfilePage() {
  const { user, signOutUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CustomerProfile>(
    emptyProfile(user?.displayName || '', user?.email || ''),
  );
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest<{ data: CustomerProfile }>('/profile', user),
      apiRequest<{ data: CustomerOrder[] }>('/orders', user),
    ])
      .then(([profileResponse, orderResponse]) => {
        if (!active) return;
        setProfile({
          ...profileResponse.data,
          name: user.displayName || profileResponse.data.name,
        });
        setOrders(orderResponse.data);
        setError('');
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Impossible de charger votre compte.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <section className="container-custom py-16 text-center">
        <h1 className="text-2xl font-bold text-dark-950">Connexion requise</h1>
        <p className="mt-2 text-dark-500">Connectez-vous pour accéder à votre profil.</p>
        <button onClick={() => navigate('/connexion')} className="btn-primary mt-6">Se connecter</button>
      </section>
    );
  }

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await updateProfile(user, { displayName: profile.name.trim() });
      const response = await apiRequest<{ data: CustomerProfile }>('/profile', user, {
        method: 'PUT',
        body: JSON.stringify({
          name: profile.name.trim(),
          phone: profile.phone,
          city: profile.city,
          address: profile.address,
        }),
      });
      setProfile(response.data);
      setNotice('Votre profil a été enregistré.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Impossible d’enregistrer votre profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    try {
      await signOutUser();
      navigate('/');
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Impossible de fermer la session.');
    }
  };

  return (
    <section className="container-custom min-h-[calc(100vh-9rem)] py-10 md:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Espace client</span>
            <h1 className="mt-2 text-3xl font-bold text-dark-950">Mon profil</h1>
            <p className="mt-2 text-sm text-dark-500">Gérez vos coordonnées et retrouvez vos commandes.</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-xl border border-dark-200 px-4 py-2.5 text-sm font-medium text-dark-600 hover:bg-dark-50"
          >
            <LogOut size={16} /> Déconnexion
          </button>
        </header>

        {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
        {notice && <p className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800" role="status">{notice}</p>}

        <div className="mt-8 grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <section className="rounded-2xl border border-dark-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary-700"><UserRound size={20} /></span>
              <div><h2 className="font-bold text-dark-900">Mes coordonnées</h2><p className="text-xs text-dark-500">Enregistrées dans votre compte client.</p></div>
            </div>
            {loading ? <p className="text-sm text-dark-500">Chargement du profil…</p> : (
              <form onSubmit={handleProfileSave} className="space-y-4">
                <label className="block text-sm font-medium text-dark-700">Nom complet
                  <input required maxLength={100} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none focus:border-primary-500" />
                </label>
                <label className="block text-sm font-medium text-dark-700">Adresse e-mail
                  <input type="email" value={profile.email} readOnly className="mt-2 w-full rounded-xl border border-dark-100 bg-dark-50 px-4 py-3 font-normal text-dark-500" />
                </label>
                <label className="block text-sm font-medium text-dark-700">Téléphone
                  <input type="tel" autoComplete="tel" required maxLength={30} value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none focus:border-primary-500" placeholder="+226…" />
                </label>
                <label className="block text-sm font-medium text-dark-700">Ville / commune
                  <input required maxLength={80} value={profile.city} onChange={(event) => setProfile({ ...profile, city: event.target.value })} className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none focus:border-primary-500" placeholder="Ouagadougou" />
                </label>
                <label className="block text-sm font-medium text-dark-700">Adresse de livraison
                  <input maxLength={180} value={profile.address} onChange={(event) => setProfile({ ...profile, address: event.target.value })} className="mt-2 w-full rounded-xl border border-dark-200 px-4 py-3 font-normal outline-none focus:border-primary-500" placeholder="Quartier, rue…" />
                </label>
                <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800 disabled:opacity-50">
                  <Save size={17} /> {saving ? 'Enregistrement…' : 'Enregistrer mon profil'}
                </button>
              </form>
            )}
          </section>

          <section className="rounded-2xl border border-dark-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div><h2 className="font-bold text-dark-900">Mes commandes</h2><p className="mt-1 text-xs text-dark-500">Les commandes restent en attente jusqu’à confirmation.</p></div>
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">{orders.length}</span>
            </div>
            {loading ? <p className="text-sm text-dark-500">Chargement des commandes…</p> : orders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-dark-200 p-8 text-center">
                <p className="font-medium text-dark-700">Aucune commande pour le moment</p>
                <button type="button" onClick={() => navigate('/accessoires')} className="mt-3 text-sm font-semibold text-primary-700 hover:underline">Découvrir les accessoires</button>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <article key={order.reference} className="rounded-xl border border-dark-100 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div><strong className="text-sm text-dark-900">{order.reference}</strong><p className="mt-1 text-xs text-dark-500">{new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(order.created_at))}</p></div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">{statusLabels[order.status] || order.status}</span>
                    </div>
                    <ul className="mt-3 space-y-1 text-xs text-dark-600">
                      {order.items.map((item, index) => <li key={`${order.reference}-${item.product_reference}-${index}`}>{item.quantity} × {item.name}</li>)}
                    </ul>
                    <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-dark-100 pt-3 text-xs">
                      <span className="text-dark-500">{paymentLabels[order.payment_method] || order.payment_method}</span>
                      <strong className="text-primary-700">{formatPrice(order.estimated_total)}</strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
