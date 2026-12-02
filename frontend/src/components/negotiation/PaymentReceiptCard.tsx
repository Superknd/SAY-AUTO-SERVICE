import React, { useState } from 'react';
import { Download, ReceiptText } from 'lucide-react';
import type { NegotiationPaymentReceipt } from '../../lib/api';
import { downloadPaymentReceiptPdf } from '../../lib/paymentReceiptPdf';
import { formatPrice } from '../../utils';

function dateLabel(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function PaymentReceiptCard({ receipt }: { receipt: NegotiationPaymentReceipt }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const downloadReceipt = async () => {
    setDownloading(true);
    setError('');
    try {
      await downloadPaymentReceiptPdf(receipt);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : 'Impossible de générer le reçu.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-dark-800" aria-label="Reçu de paiement">
      <div className="flex items-center gap-2 text-emerald-800">
        <ReceiptText size={16} />
        <p className="text-xs font-bold uppercase tracking-wide">Reçu de paiement disponible</p>
      </div>
      <p className="mt-2 text-sm font-bold">{formatPrice(receipt.amount, 'FCFA')}</p>
      <p className="mt-1 text-[11px] leading-5 text-dark-600">
        {receipt.receipt_reference} · {dateLabel(receipt.paid_at)}
      </p>
      <button
        type="button"
        onClick={() => void downloadReceipt()}
        disabled={downloading}
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
      >
        <Download size={14} />{downloading ? 'Génération…' : 'Télécharger le reçu PDF'}
      </button>
      {error && <p className="mt-2 text-xs text-red-700" role="alert">{error}</p>}
    </section>
  );
}
