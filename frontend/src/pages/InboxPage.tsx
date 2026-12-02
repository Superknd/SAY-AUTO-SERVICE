import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageCircle, Send, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  NegotiationPaymentRequest,
  createNegotiation,
  getNegotiation,
  getNegotiations,
  NegotiationStart,
  NegotiationSummary,
  NegotiationThread,
  pendingNegotiationStorageKey,
  sendNegotiationMessage,
} from '../lib/api';
import { formatPrice } from '../utils';
import { NegotiationPaymentDialog } from '../components/negotiation/NegotiationPaymentDialog';
import { PaymentReceiptCard } from '../components/negotiation/PaymentReceiptCard';

function readPendingNegotiation(): NegotiationStart | null {
  const stored = sessionStorage.getItem(pendingNegotiationStorageKey);
  if (!stored) return null;

  try {
    const value: unknown = JSON.parse(stored);
    if (
      typeof value === 'object'
      && value !== null
      && 'product_reference' in value
      && typeof value.product_reference === 'string'
      && 'product_name' in value
      && typeof value.product_name === 'string'
      && 'product_price' in value
      && typeof value.product_price === 'number'
      && 'body' in value
      && typeof value.body === 'string'
    ) {
      return {
        product_reference: value.product_reference,
        product_name: value.product_name,
        product_price: value.product_price,
        body: value.body,
        ...('offer_price' in value && typeof value.offer_price === 'number'
          ? { offer_price: value.offer_price }
          : {}),
      };
    }
  } catch {
    sessionStorage.removeItem(pendingNegotiationStorageKey);
  }

  return null;
}

function dateLabel(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function MessageThread({
  thread,
  body,
  offerPrice,
  sending,
  onPay,
  onBodyChange,
  onOfferPriceChange,
  onSend,
}: {
  thread: NegotiationThread;
  body: string;
  offerPrice: string;
  sending: boolean;
  onPay: (paymentRequest: NegotiationPaymentRequest) => void;
  onBodyChange: (value: string) => void;
  onOfferPriceChange: (value: string) => void;
  onSend: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-dark-200 bg-white shadow-sm">
      <header className="border-b border-dark-100 p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">Discussion avec l’administration</p>
        <h2 className="mt-1 text-lg font-bold text-dark-900">{thread.product_name}</h2>
        <p className="mt-1 text-sm text-dark-500">Prix affiché : {formatPrice(thread.product_price, 'FCFA')}</p>
        <p className="mt-1 text-xs text-dark-400">Réf. {thread.product_reference}</p>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto bg-dark-50 p-5" aria-live="polite">
        {thread.messages.map((message) => (
          <div key={message.id} className={`flex ${message.sender_is_admin ? 'justify-start' : 'justify-end'}`}>
            <article className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.sender_is_admin ? 'rounded-bl-md bg-white text-dark-800 shadow-sm' : 'rounded-br-md bg-primary-700 text-white'}`}>
              <p className={`mb-1 text-[11px] font-semibold ${message.sender_is_admin ? 'text-primary-700' : 'text-primary-100'}`}>{message.sender_name}</p>
              <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
              {message.offer_price !== null && (
                <p className={`mt-2 border-t pt-2 text-sm font-bold ${message.sender_is_admin ? 'border-dark-100 text-primary-700' : 'border-white/20 text-white'}`}>
                  Proposition : {formatPrice(message.offer_price, 'FCFA')}
                </p>
              )}
              {message.payment_request && (
                <section className="mt-3 rounded-xl border border-primary-100 bg-primary-50 p-4" aria-label="Demande de paiement">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-primary-700">Prix convenu · paiement</p>
                  <strong className="mt-1 block text-lg text-dark-900">{formatPrice(message.payment_request.amount, 'FCFA')}</strong>
                  {message.payment_request.status === 'pending' ? (
                    <button type="button" onClick={() => onPay(message.payment_request!)} className="mt-3 inline-flex w-full items-center justify-center rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-800">
                      Procéder au paiement
                    </button>
                  ) : message.payment_request.status === 'order_created' ? (
                    <p className="mt-2 text-xs leading-5 text-dark-600">
                      Demande enregistrée{message.payment_request.order_reference ? ` · ${message.payment_request.order_reference}` : ''}. Aucun débit n’a été effectué.
                    </p>
                  ) : message.payment_request.status === 'paid' ? (
                    <p className="mt-2 text-xs leading-5 text-emerald-800">Paiement confirmé par l’administration.</p>
                  ) : (
                    <p className="mt-2 text-xs text-dark-500">Cette demande est annulée ou remplacée.</p>
                  )}
                </section>
              )}
              {message.payment_receipt && <PaymentReceiptCard receipt={message.payment_receipt} />}
              <time className={`mt-2 block text-[10px] ${message.sender_is_admin ? 'text-dark-400' : 'text-primary-100'}`}>{dateLabel(message.created_at)}</time>
            </article>
          </div>
        ))}
      </div>

      <form className="space-y-3 border-t border-dark-100 p-4" onSubmit={onSend}>
        <label className="block text-xs font-medium text-dark-600">
          Votre message
          <textarea
            required
            rows={2}
            maxLength={2000}
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            placeholder="Écrivez votre message à l’administration…"
            className="mt-1 w-full resize-y rounded-xl border border-dark-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary-500"
          />
        </label>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="block text-xs font-medium text-dark-600">
            Nouvelle proposition (FCFA), facultative
            <input
              type="number"
              min="1"
              max="1000000000"
              value={offerPrice}
              onChange={(event) => onOfferPriceChange(event.target.value)}
              className="mt-1 block w-full rounded-xl border border-dark-200 px-3 py-2 text-sm font-normal outline-none focus:border-primary-500 sm:w-56"
            />
          </label>
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={16} />{sending ? 'Envoi…' : 'Envoyer'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function InboxPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [negotiations, setNegotiations] = useState<NegotiationSummary[]>([]);
  const [thread, setThread] = useState<NegotiationThread | null>(null);
  const [pendingNegotiation, setPendingNegotiation] = useState<NegotiationStart | null>(readPendingNegotiation);
  const [activePaymentRequest, setActivePaymentRequest] = useState<NegotiationPaymentRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [body, setBody] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [error, setError] = useState('');
  const selectedId = searchParams.get('conversation');

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const load = async () => {
      try {
        const { data } = await getNegotiations(user);
        if (active) {
          setNegotiations(data);
          setError('');
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Impossible de charger la messagerie.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    const interval = window.setInterval(() => void load(), 7000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [user]);

  useEffect(() => {
    if (!user || !selectedId) {
      setThread(null);
      return undefined;
    }
    const id = Number(selectedId);
    if (!Number.isInteger(id) || id < 1) {
      setError('Cette conversation est introuvable.');
      return undefined;
    }

    let active = true;
    const load = async () => {
      try {
        const { data } = await getNegotiation(user, id);
        if (active) setThread(data);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Impossible de charger cette conversation.');
      }
    };

    setThread(null);
    void load();
    const interval = window.setInterval(() => void load(), 7000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [user, selectedId]);

  const selectedSummary = useMemo(
    () => negotiations.find((item) => String(item.id) === selectedId),
    [negotiations, selectedId],
  );

  if (!user) {
    return (
      <section className="container-custom py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-dark-200 bg-white p-8 text-center shadow-sm">
          <MessageCircle className="mx-auto h-10 w-10 text-primary-700" />
          <h1 className="mt-4 text-2xl font-bold text-dark-950">Votre messagerie</h1>
          <p className="mt-2 text-sm leading-6 text-dark-500">Connectez-vous pour retrouver vos échanges et négocier directement avec l’administration.</p>
          <Link to="/connexion?redirect=messagerie" className="btn-primary mt-6">Se connecter</Link>
        </div>
      </section>
    );
  }

  const selectNegotiation = (item: NegotiationSummary) => {
    setSearchParams({ conversation: String(item.id) });
  };

  const sendPendingNegotiation = async () => {
    if (!pendingNegotiation) return;
    setSending(true);
    setError('');
    try {
      const { data } = await createNegotiation(user, pendingNegotiation);
      sessionStorage.removeItem(pendingNegotiationStorageKey);
      setPendingNegotiation(null);
      setNegotiations((current) => [data, ...current.filter((item) => item.id !== data.id)]);
      setSearchParams({ conversation: String(data.id) });
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Impossible d’envoyer votre demande.');
    } finally {
      setSending(false);
    }
  };

  const discardPendingNegotiation = () => {
    sessionStorage.removeItem(pendingNegotiationStorageKey);
    setPendingNegotiation(null);
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!thread || !body.trim()) return;
    setSending(true);
    setError('');
    try {
      const { data } = await sendNegotiationMessage(user, thread.id, {
        body: body.trim(),
        ...(offerPrice ? { offer_price: Number(offerPrice) } : {}),
      });
      setThread((current) => current ? { ...current, messages: [...current.messages, data], last_message: data, last_message_at: data.created_at } : current);
      setBody('');
      setOfferPrice('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Impossible d’envoyer le message.');
    } finally {
      setSending(false);
    }
  };

  const refreshNegotiation = async () => {
    if (!user || !thread) return;
    try {
      const { data } = await getNegotiation(user, thread.id);
      setThread(data);
      setNegotiations((current) => current.map((item) => item.id === data.id
        ? { ...item, last_message: data.last_message, last_message_at: data.last_message_at }
        : item));
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Impossible d’actualiser la conversation.');
    }
  };

  return (
    <section className="container-custom min-h-[calc(100vh-9rem)] py-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-7">
          <span className="text-xs font-bold uppercase tracking-[.18em] text-amber-700">Espace client</span>
          <h1 className="mt-2 text-3xl font-bold text-dark-950">Ma messagerie</h1>
          <p className="mt-2 text-sm text-dark-500">Échangez directement avec SAY AUTO SERVICE pour discuter du prix et faire vos propositions.</p>
        </header>

        {error && <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}

        {pendingNegotiation && (
          <section className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-bold text-amber-950">Votre demande est prête à être envoyée</h2>
            <p className="mt-1 text-sm text-amber-900">{pendingNegotiation.product_name} · {formatPrice(pendingNegotiation.product_price, 'FCFA')}</p>
            <p className="mt-2 text-sm text-amber-900">{pendingNegotiation.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" disabled={sending} onClick={() => void sendPendingNegotiation()} className="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-800 disabled:opacity-50">
                {sending ? 'Envoi…' : 'Envoyer à l’administration'}
              </button>
              <button type="button" disabled={sending} onClick={discardPendingNegotiation} className="rounded-xl border border-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-100">
                Annuler
              </button>
            </div>
          </section>
        )}

        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="overflow-hidden rounded-2xl border border-dark-200 bg-white shadow-sm">
            <div className="border-b border-dark-100 px-5 py-4">
              <h2 className="font-bold text-dark-900">Conversations</h2>
              <p className="mt-1 text-xs text-dark-500">{negotiations.length} échange{negotiations.length === 1 ? '' : 's'}</p>
            </div>
            <div className="max-h-[620px] overflow-y-auto">
              {loading ? <p className="p-5 text-sm text-dark-500">Chargement des conversations…</p> : negotiations.length === 0 ? (
                <div className="p-6 text-center">
                  <UserRound className="mx-auto h-8 w-8 text-dark-300" />
                  <p className="mt-3 text-sm font-medium text-dark-700">Aucune conversation</p>
                  <p className="mt-1 text-xs leading-5 text-dark-500">Ouvrez un produit et choisissez « Négocier le prix » pour commencer.</p>
                  <Link to="/accessoires" className="mt-3 inline-block text-sm font-semibold text-primary-700 hover:underline">Voir les accessoires</Link>
                </div>
              ) : (
                negotiations.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => selectNegotiation(item)}
                    className={`block w-full border-b border-dark-100 px-5 py-4 text-left transition hover:bg-dark-50 ${selectedId === String(item.id) ? 'bg-primary-50' : 'bg-white'}`}
                  >
                    <span className="block truncate text-sm font-semibold text-dark-900">{item.product_name}</span>
                    <span className="mt-1 block truncate text-xs text-dark-500">{item.last_message?.body || 'Aucun message'}</span>
                    <span className="mt-2 block text-[11px] text-dark-400">{item.last_message_at ? dateLabel(item.last_message_at) : dateLabel(item.created_at)}</span>
                  </button>
                ))
              )}
            </div>
          </aside>

          <div className="min-w-0">
            {thread ? (
              <MessageThread
                thread={thread}
                body={body}
                offerPrice={offerPrice}
                sending={sending}
                onPay={setActivePaymentRequest}
                onBodyChange={setBody}
                onOfferPriceChange={setOfferPrice}
                onSend={sendMessage}
              />
            ) : selectedId ? (
              <div className="rounded-2xl border border-dark-200 bg-white p-8 text-center text-sm text-dark-500">
                {selectedSummary || loading ? 'Chargement de la conversation…' : 'Cette conversation est introuvable.'}
              </div>
            ) : (
              <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-dashed border-dark-300 bg-white p-8 text-center">
                <MessageCircle className="h-10 w-10 text-primary-600" />
                <h2 className="mt-4 text-lg font-bold text-dark-900">Choisissez une conversation</h2>
                <p className="mt-2 max-w-sm text-sm leading-6 text-dark-500">Vos échanges avec l’administration et vos propositions de prix apparaîtront ici.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {user && thread && activePaymentRequest && (
        <NegotiationPaymentDialog
          user={user}
          negotiationId={thread.id}
          productName={thread.product_name}
          paymentRequest={activePaymentRequest}
          onClose={() => setActivePaymentRequest(null)}
          onOrderCreated={() => void refreshNegotiation()}
        />
      )}
    </section>
  );
}
