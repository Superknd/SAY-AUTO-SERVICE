import { FormEvent, useEffect, useState } from 'react';
import { Check, CreditCard, LockKeyhole, ShieldCheck, Smartphone, X } from 'lucide-react';
import type { User } from '@firebase/auth';
import { apiRequest, createNegotiationPaymentOrder } from '../../lib/api';
import type { CustomerProfile, NegotiationPaymentRequest } from '../../lib/api';
import type { PaymentMethod } from '../../types';
import { formatPrice } from '../../utils';
import { paymentMethods } from '../checkout/paymentMethods';

interface NegotiationPaymentDialogProps {
  user: User;
  negotiationId: number;
  productName: string;
  paymentRequest: NegotiationPaymentRequest;
  onClose: () => void;
  onOrderCreated: () => void;
}

interface CustomerDetails {
  name: string;
  phone: string;
  city: string;
  address: string;
}

export function NegotiationPaymentDialog({
  user,
  negotiationId,
  productName,
  paymentRequest,
  onClose,
  onOrderCreated,
}: NegotiationPaymentDialogProps) {
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: user.displayName || '',
    phone: '',
    city: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [orderReference, setOrderReference] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const { data } = await apiRequest<{ data: CustomerProfile }>('/profile', user);
        if (!active) return;
        setCustomer((current) => ({
          name: user.displayName || data.name || current.name,
          phone: data.phone || current.phone,
          city: data.city || current.city,
          address: data.address || current.address,
        }));
        setPaymentPhone(data.phone || '');
      } catch (profileError) {
        if (active) setError(profileError instanceof Error ? profileError.message : 'Impossible de charger votre profil.');
      } finally {
        if (active) setLoadingProfile(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paymentMethod) {
      setError('Choisissez un moyen de paiement pour continuer.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const { data } = await createNegotiationPaymentOrder(user, negotiationId, paymentRequest.id, {
        customer,
        payment_method: paymentMethod,
        ...(paymentMethod === 'card' ? {} : { payment_phone: paymentPhone }),
      });
      setOrderReference(data.reference);
      onOrderCreated();
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : 'Impossible de préparer cette demande de paiement.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedMethod = paymentMethods.find((method) => method.id === paymentMethod);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="negotiated-payment-title">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-dark-100 bg-white px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.16em] text-primary-700">Paiement après négociation</p>
            <h2 id="negotiated-payment-title" className="mt-1 text-lg font-bold text-dark-950">Régler le prix convenu</h2>
          </div>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Fermer" className="rounded-full p-2 text-dark-500 hover:bg-dark-100 disabled:opacity-50">
            <X size={20} />
          </button>
        </header>

        <div className="space-y-5 p-5 sm:p-7">
          {orderReference ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
                <Check className="mb-3 text-emerald-700" size={24} />
                <h3 className="font-bold">Demande de paiement enregistrée</h3>
                <p className="mt-2 text-sm">Référence de commande : <strong>{orderReference}</strong></p>
                <p className="mt-1 text-sm">Montant convenu : <strong>{formatPrice(paymentRequest.amount, 'FCFA')}</strong></p>
              </div>
              <div className="rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                Les paiements par carte et mobile money ne sont pas encore raccordés aux agrégateurs. Aucun débit n’a été effectué. L’administration confirmera la commande.
              </div>
              <button type="button" onClick={onClose} className="w-full rounded-xl bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800">Retour à la discussion</button>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-primary-100 bg-primary-50 p-4">
                <p className="text-sm font-semibold text-dark-900">{productName}</p>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <span className="text-sm text-dark-600">Montant convenu</span>
                  <strong className="text-lg text-primary-800">{formatPrice(paymentRequest.amount, 'FCFA')}</strong>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                <ShieldCheck className="mt-0.5 shrink-0" size={18} />
                <p>Cette étape prépare la commande au montant fixé dans la discussion. Les agrégateurs ne sont pas encore connectés : aucun paiement ne sera débité.</p>
              </div>

              <form className="space-y-5" onSubmit={submitOrder}>
                <div>
                  <h3 className="mb-3 text-sm font-bold text-dark-900">Vos coordonnées</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-medium text-dark-600 sm:col-span-2">
                      Nom complet
                      <input required maxLength={100} autoComplete="name" value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} className="mt-1 w-full rounded-lg border border-dark-200 px-3 py-2.5 text-sm font-normal" />
                    </label>
                    <label className="text-xs font-medium text-dark-600">
                      Téléphone
                      <input required type="tel" maxLength={30} autoComplete="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} className="mt-1 w-full rounded-lg border border-dark-200 px-3 py-2.5 text-sm font-normal" />
                    </label>
                    <label className="text-xs font-medium text-dark-600">
                      Ville / commune
                      <input required maxLength={80} autoComplete="address-level2" value={customer.city} onChange={(event) => setCustomer({ ...customer, city: event.target.value })} className="mt-1 w-full rounded-lg border border-dark-200 px-3 py-2.5 text-sm font-normal" />
                    </label>
                    <label className="text-xs font-medium text-dark-600 sm:col-span-2">
                      Adresse de livraison (facultative)
                      <input maxLength={180} autoComplete="street-address" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} className="mt-1 w-full rounded-lg border border-dark-200 px-3 py-2.5 text-sm font-normal" />
                    </label>
                  </div>
                </div>

                <fieldset>
                  <legend className="mb-3 text-sm font-bold text-dark-900">Moyen de paiement</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {paymentMethods.map((method) => (
                      <label key={method.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${paymentMethod === method.id ? 'border-primary-500 bg-primary-50' : 'border-dark-200 hover:border-primary-300'}`}>
                        <input type="radio" name="negotiated-payment-method" value={method.id} checked={paymentMethod === method.id} onChange={() => { setPaymentMethod(method.id); setError(''); }} />
                        <span className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold ${method.className}`}>{method.mark}</span>
                        <span className="min-w-0"><strong className="block text-sm text-dark-900">{method.label}</strong><small className="text-xs text-dark-500">{method.hint}</small></span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {paymentMethod === 'card' && (
                  <div className="flex gap-3 rounded-xl bg-dark-50 p-4 text-sm leading-6 text-dark-700">
                    <CreditCard className="mt-0.5 shrink-0 text-primary-700" size={18} />
                    <p>Aucun numéro de carte n’est demandé ici. La saisie se fera sur la page sécurisée de l’agrégateur lorsqu’il sera intégré.</p>
                  </div>
                )}

                {paymentMethod && paymentMethod !== 'card' && (
                  <div className="space-y-2 rounded-xl bg-dark-50 p-4">
                    <label className="block text-xs font-medium text-dark-600">
                      Numéro du compte mobile à débiter
                      <input required type="tel" maxLength={30} autoComplete="tel" value={paymentPhone} onChange={(event) => setPaymentPhone(event.target.value)} className="mt-1 w-full rounded-lg border border-dark-200 bg-white px-3 py-2.5 text-sm font-normal" placeholder="+226 70 00 00 00" />
                    </label>
                    <p className="flex gap-2 text-xs leading-5 text-dark-500"><Smartphone size={15} className="shrink-0" /> N’indiquez aucun PIN ou code OTP sur ce site.</p>
                  </div>
                )}

                {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

                <button type="submit" disabled={submitting || loadingProfile} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50">
                  <LockKeyhole size={17} />{submitting ? 'Enregistrement…' : `Préparer le paiement de ${formatPrice(paymentRequest.amount, 'FCFA')}`}
                </button>
                {loadingProfile && <p className="text-center text-xs text-dark-500">Chargement de votre profil…</p>}
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
