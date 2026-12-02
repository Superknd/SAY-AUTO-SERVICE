import React, { FormEvent, useEffect, useState } from 'react';
import { CreditCard, MessageCircle, Send } from 'lucide-react';
import {
  AdminNegotiationSummary,
  AdminNegotiationThread,
  confirmAdminNegotiationPayment,
  createAdminNegotiationPaymentRequest,
  getAdminNegotiation,
  getAdminNegotiations,
  sendAdminNegotiationMessage,
} from '../../lib/adminApi';
import { PaymentReceiptCard } from './PaymentReceiptCard';
import { formatPrice } from '../../utils';

function dateLabel(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function AdminNegotiationPanel({ token }: { token: string }) {
  const [negotiations, setNegotiations] = useState<AdminNegotiationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [thread, setThread] = useState<AdminNegotiationThread | null>(null);
  const [body, setBody] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendingPayment, setSendingPayment] = useState(false);
  const [confirmingPaymentRequestId, setConfirmingPaymentRequestId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await getAdminNegotiations(token);
        if (active) {
          setNegotiations(data);
          setSelectedId((current) => current ?? data[0]?.id ?? null);
          setError('');
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Impossible de charger les conversations.');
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
  }, [token]);

  useEffect(() => {
    if (selectedId === null) {
      setThread(null);
      return undefined;
    }

    let active = true;
    const load = async () => {
      try {
        const { data } = await getAdminNegotiation(token, selectedId);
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
  }, [token, selectedId]);

  useEffect(() => {
    if (!thread) {
      setPaymentAmount('');
      return;
    }

    const agreedOffer = [...thread.messages].reverse().find((message) => message.sender_is_admin && message.offer_price !== null);
    setPaymentAmount(agreedOffer?.offer_price ? String(agreedOffer.offer_price) : '');
  }, [thread?.id]);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!thread || !body.trim()) return;
    setSending(true);
    setError('');
    try {
      const { data } = await sendAdminNegotiationMessage(token, thread.id, {
        body: body.trim(),
        ...(offerPrice ? { offer_price: Number(offerPrice) } : {}),
      });
      setThread((current) => current ? { ...current, messages: [...current.messages, data], last_message: data, last_message_at: data.created_at } : current);
      setNegotiations((current) => current.map((item) => item.id === thread.id
        ? { ...item, last_message: data, last_message_at: data.created_at }
        : item));
      setBody('');
      setOfferPrice('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Impossible d’envoyer le message.');
    } finally {
      setSending(false);
    }
  };

  const sendPaymentRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!thread || !paymentAmount || Number(paymentAmount) < 1) return;
    setSendingPayment(true);
    setError('');
    try {
      const { data } = await createAdminNegotiationPaymentRequest(token, thread.id, Number(paymentAmount));
      setThread((current) => current ? { ...current, messages: [...current.messages, data], last_message: data, last_message_at: data.created_at } : current);
      setNegotiations((current) => current.map((item) => item.id === thread.id
        ? { ...item, last_message: data, last_message_at: data.created_at }
        : item));
      setPaymentAmount('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Impossible d’envoyer le bouton de paiement.');
    } finally {
      setSendingPayment(false);
    }
  };

  const confirmPayment = async (paymentRequestId: number) => {
    if (!thread || confirmingPaymentRequestId !== null) return;
    const confirmed = window.confirm(
      'Confirmez uniquement après avoir vérifié que le paiement a réellement été reçu. Cette action est définitive et publiera un reçu au client.',
    );
    if (!confirmed) return;

    setConfirmingPaymentRequestId(paymentRequestId);
    setError('');
    try {
      const { data } = await confirmAdminNegotiationPayment(token, thread.id, paymentRequestId);
      setThread((current) => current ? { ...current, messages: [...current.messages, data], last_message: data, last_message_at: data.created_at } : current);
      setNegotiations((current) => current.map((item) => item.id === thread.id
        ? { ...item, last_message: data, last_message_at: data.created_at }
        : item));
    } catch (confirmError) {
      setError(confirmError instanceof Error ? confirmError.message : 'Impossible de confirmer le paiement.');
    } finally {
      setConfirmingPaymentRequestId(null);
    }
  };

  return (
    <section className="admin-panel p-0">
      <div className="grid min-h-[620px] lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="border-b border-dark-100 lg:border-b-0 lg:border-r">
          <div className="border-b border-dark-100 px-5 py-4">
            <h2 className="font-semibold text-dark-900">Conversations clients</h2>
            <p className="mt-1 text-xs text-dark-500">{negotiations.length} demande{negotiations.length === 1 ? '' : 's'}</p>
          </div>
          <div className="max-h-[620px] overflow-y-auto">
            {loading ? <p className="p-5 text-sm text-dark-500">Chargement…</p> : negotiations.length === 0 ? (
              <p className="p-5 text-sm text-dark-500">Aucune demande de négociation pour le moment.</p>
            ) : negotiations.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`block w-full border-b border-dark-100 px-5 py-4 text-left transition hover:bg-dark-50 ${selectedId === item.id ? 'bg-primary-50' : 'bg-white'}`}
              >
                <span className="block truncate text-sm font-semibold text-dark-900">{item.product_name}</span>
                <span className="mt-1 block truncate text-xs text-dark-600">{item.customer.name}</span>
                <span className="mt-1 block truncate text-xs text-dark-400">{item.last_message?.body || 'Aucun message'}</span>
                <span className="mt-2 block text-[11px] text-dark-400">{item.last_message_at ? dateLabel(item.last_message_at) : dateLabel(item.created_at)}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0 p-4 sm:p-6">
          {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          {thread ? (
            <div className="flex min-h-[560px] flex-col overflow-hidden rounded-xl border border-dark-200 bg-white">
              <header className="border-b border-dark-100 p-4">
                <h3 className="font-bold text-dark-900">{thread.customer.name} · {thread.product_name}</h3>
                <p className="mt-1 text-xs text-dark-500">{thread.customer.email}{thread.customer.phone ? ` · ${thread.customer.phone}` : ''}{thread.customer.city ? ` · ${thread.customer.city}` : ''}</p>
                <p className="mt-2 text-xs text-primary-700">Prix affiché : {formatPrice(thread.product_price, 'FCFA')} · Réf. {thread.product_reference}</p>
              </header>
              <div className="flex-1 space-y-4 overflow-y-auto bg-dark-50 p-4" aria-live="polite">
                {thread.messages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender_is_admin ? 'justify-end' : 'justify-start'}`}>
                    <article className={`max-w-[85%] rounded-2xl px-4 py-3 ${message.sender_is_admin ? 'rounded-br-md bg-primary-700 text-white' : 'rounded-bl-md bg-white text-dark-800 shadow-sm'}`}>
                      <p className={`mb-1 text-[11px] font-semibold ${message.sender_is_admin ? 'text-primary-100' : 'text-primary-700'}`}>{message.sender_name}</p>
                      <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
                      {message.offer_price !== null && <p className={`mt-2 border-t pt-2 text-sm font-bold ${message.sender_is_admin ? 'border-white/20 text-white' : 'border-dark-100 text-primary-700'}`}>Proposition : {formatPrice(message.offer_price, 'FCFA')}</p>}
                      {message.payment_request && (
                        <div className={`mt-3 rounded-xl p-3 ${message.sender_is_admin ? 'bg-white/10' : 'bg-primary-50 text-dark-800'}`}>
                          <p className={`text-[10px] font-bold uppercase tracking-wide ${message.sender_is_admin ? 'text-primary-100' : 'text-primary-700'}`}>Bouton de paiement envoyé</p>
                          <strong className="mt-1 block text-base">{formatPrice(message.payment_request.amount, 'FCFA')}</strong>
                          <span className={`mt-1 block text-xs ${message.sender_is_admin ? 'text-primary-100' : 'text-dark-500'}`}>
                            {message.payment_request.status === 'pending'
                              ? 'En attente du client'
                              : message.payment_request.status === 'order_created'
                                ? `Commande enregistrée${message.payment_request.order_reference ? ` · ${message.payment_request.order_reference}` : ''} — paiement à vérifier`
                                : message.payment_request.status === 'paid'
                                  ? 'Paiement confirmé'
                                  : 'Demande annulée ou remplacée'}
                          </span>
                          {message.payment_request.status === 'order_created' && (
                            <button
                              type="button"
                              disabled={confirmingPaymentRequestId !== null}
                              onClick={() => void confirmPayment(message.payment_request!.id)}
                              className="mt-3 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
                            >
                              {confirmingPaymentRequestId === message.payment_request.id ? 'Confirmation…' : 'Confirmer le paiement reçu'}
                            </button>
                          )}
                        </div>
                      )}
                      {message.payment_receipt && <PaymentReceiptCard receipt={message.payment_receipt} />}
                      <time className={`mt-2 block text-[10px] ${message.sender_is_admin ? 'text-primary-100' : 'text-dark-400'}`}>{dateLabel(message.created_at)}</time>
                    </article>
                  </div>
                ))}
              </div>
              <form className="space-y-3 border-t border-dark-100 p-4" onSubmit={sendMessage}>
                <label className="block text-xs font-medium text-dark-600">
                  Répondre au client
                  <textarea required rows={2} maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} className="mt-1 w-full resize-y rounded-xl border border-dark-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary-500" />
                </label>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <label className="block text-xs font-medium text-dark-600">
                    Proposition de prix (FCFA), facultative
                    <input type="number" min="1" max="1000000000" value={offerPrice} onChange={(event) => setOfferPrice(event.target.value)} className="mt-1 block w-full rounded-xl border border-dark-200 px-3 py-2 text-sm font-normal outline-none focus:border-primary-500 sm:w-56" />
                  </label>
                  <button type="submit" disabled={sending || !body.trim()} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-800 disabled:opacity-50">
                    <Send size={14} />{sending ? 'Envoi…' : 'Envoyer la réponse'}
                  </button>
                </div>
              </form>
              <form className="space-y-3 border-t border-dark-100 bg-amber-50/60 p-4" onSubmit={sendPaymentRequest}>
                <div>
                  <label className="block text-xs font-medium text-dark-700">
                    Montant convenu (FCFA)
                    <input
                      type="number"
                      required
                      min="1"
                      max="1000000000"
                      value={paymentAmount}
                      onChange={(event) => setPaymentAmount(event.target.value)}
                      className="mt-1 block w-full rounded-xl border border-dark-200 bg-white px-3 py-2 text-sm font-normal outline-none focus:border-primary-500 sm:w-56"
                    />
                  </label>
                  <p className="mt-1 text-[11px] leading-5 text-dark-500">Après accord avec le client, envoyez un bouton avec ce montant fixe.</p>
                </div>
                <button type="submit" disabled={sendingPayment || !paymentAmount || Number(paymentAmount) < 1} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50">
                  <CreditCard size={14} />{sendingPayment ? 'Envoi…' : 'Envoyer le bouton de paiement'}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex min-h-[560px] flex-col items-center justify-center rounded-xl border border-dashed border-dark-200 bg-white p-8 text-center">
              <MessageCircle className="h-9 w-9 text-primary-600" />
              <h3 className="mt-3 font-semibold text-dark-900">{loading ? 'Chargement des conversations…' : 'Sélectionnez une conversation'}</h3>
              <p className="mt-1 text-sm text-dark-500">Les demandes de prix des clients s’afficheront ici.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
