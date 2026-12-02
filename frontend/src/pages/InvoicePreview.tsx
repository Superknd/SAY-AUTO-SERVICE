import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import type { AdminInvoiceSettings, AdminOrder } from '../lib/adminApi';
import { downloadInvoicePdf } from '../lib/invoicePdf';
import './invoice.css';

const money = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount);

const paymentLabels: Record<string, string> = {
  card: 'Carte bancaire',
  moov_money: 'Moov Money',
  orange_money: 'Orange Money',
  telecel_money: 'Telecel Money',
};

const statusLabels: Record<AdminOrder['status'], string> = {
  pending_review: 'En attente de confirmation',
  confirmed: 'Commande confirmée',
  in_progress: 'En cours de traitement',
  delivered: 'Commande livrée',
  cancelled: 'Commande annulée',
};

export function InvoicePreview({
  order,
  settings,
  onClose,
}: {
  order: AdminOrder;
  settings: AdminInvoiceSettings;
  onClose: () => void;
}) {
  const [downloading, setDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState('');
  const issuedAt = new Date();
  const dueAt = new Date(issuedAt);
  dueAt.setDate(dueAt.getDate() + 30);
  const totalBeforeTax = order.items.reduce((total, item) => total + item.quantity * item.unit_price, 0);
  const taxes = settings.taxes.map((tax) => ({ ...tax, amount: Math.round(totalBeforeTax * tax.rate / 100) }));
  const totalWithTax = totalBeforeTax + taxes.reduce((total, tax) => total + tax.amount, 0);
  const invoiceReference = `SAS-${new Date(order.created_at).getFullYear()}-${String(order.id).padStart(4, '0')}`;
  const isPending = order.status === 'pending_review';
  const terms = settings.conditions.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  const download = async () => {
    setDownloading(true);
    setDownloadError('');
    try {
      await downloadInvoicePdf(order, settings);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : 'Impossible de télécharger la facture.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="invoice-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="invoice-modal" role="dialog" aria-modal="true" aria-labelledby="invoice-title">
        <div className="invoice-modal-actions">
          <span>Aperçu de la facture</span>
          <div>
            <button type="button" className="invoice-print-button" onClick={() => void download()} disabled={downloading}><Download size={16} />{downloading ? 'Préparation…' : 'Télécharger PDF'}</button>
            <button type="button" className="invoice-print-button invoice-print-secondary" onClick={() => window.print()}><Printer size={16} />Imprimer</button>
            <button type="button" className="invoice-close-button" onClick={onClose} aria-label="Fermer l’aperçu"><X size={19} /></button>
          </div>
        </div>
        {downloadError && <p className="invoice-download-error" role="alert">{downloadError}</p>}
        <article className="invoice-document">
          <header className="invoice-header">
            <div className="invoice-brand-row">
              <img src="/images/logo/logo.png" alt="Logo SAY AUTO SERVICE" />
              <div>
                <h1>SAY AUTO SERVICE</h1>
                <p>Vente · Importation · Exportation automobile</p>
                <span>Ouagadougou, Burkina Faso</span>
              </div>
            </div>
            <div className="invoice-contact-line">
              <span>+226 76 93 94 96 · +226 70 34 69 45 · +226 78 05 44 41</span>
              <span>WhatsApp : +226 76 93 94 96</span>
            </div>
          </header>

          <div className="invoice-title-row">
            <div className="invoice-title-label">
              <span aria-hidden="true">▤</span>
              <div><h2 id="invoice-title">{isPending ? 'FACTURE PRO FORMA' : 'FACTURE'}</h2><p>Véhicules & accessoires auto</p></div>
            </div>
            <dl className="invoice-reference">
              <div><dt>N° Facture :</dt><dd>{invoiceReference}</dd></div>
              <div><dt>N° Commande :</dt><dd>{order.reference}</dd></div>
              <div><dt>Date d’émission :</dt><dd>{issuedAt.toLocaleDateString('fr-FR')}</dd></div>
              <div><dt>Échéance :</dt><dd>{dueAt.toLocaleDateString('fr-FR')}</dd></div>
            </dl>
          </div>

          <section className="invoice-customer">
            <h3>Client</h3>
            <p><strong>Nom :</strong> {order.customer.name}</p>
            <p><strong>Tél. :</strong> {order.customer.phone || '—'}</p>
            <p><strong>E-mail :</strong> {order.customer.email}</p>
            <p><strong>Localité :</strong> {[order.customer.city, order.customer.address].filter(Boolean).join(', ') || 'Ouagadougou, Burkina Faso'}</p>
          </section>

          <div className="invoice-table-wrap">
            <table className="invoice-items">
              <thead><tr><th>#</th><th>Désignation</th><th>Quantité</th><th>Prix unitaire<br />(FCFA)</th><th>Montant<br />(FCFA)</th></tr></thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={`${item.product_reference}-${index}`}>
                    <td>{index + 1}</td><td>{item.name}</td><td>{item.quantity}</td>
                    <td>{money(item.unit_price)}</td><td>{money(item.quantity * item.unit_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="invoice-lower">
            <section className="invoice-terms">
              <h3>Conditions de vente</h3>
              <p>• Paiement : {paymentLabels[order.payment_method] ?? order.payment_method}</p>
              <p>• Statut : {statusLabels[order.status]}</p>
              {terms.map((term, index) => <p key={`term-${index}`}>• {term}</p>)}
              {isPending && <p className="invoice-pending-note">Cette facture pro forma est établie sous réserve de confirmation de la commande et du prix final.</p>}
            </section>
            <section className="invoice-totals" aria-label="Totaux de la facture">
              <div><span>Total HT :</span><strong>{money(totalBeforeTax)} FCFA</strong></div>
              {taxes.map((tax, index) => <div key={`tax-${index}`}><span>{tax.label} ({tax.rate} %) :</span><strong>{money(tax.amount)} FCFA</strong></div>)}
              <div className="invoice-grand-total"><span>Total TTC :</span><strong>{money(totalWithTax)} FCFA</strong></div>
            </section>
          </div>

          <footer className="invoice-footer">
            <p>Merci pour votre confiance !</p>
            <div className="invoice-signature">
              {settings.stamp_data_url && <img src={settings.stamp_data_url} alt="Tampon de l’entreprise" />}
              <strong>La Direction Générale</strong><span>SAY AUTO SERVICE · Ouagadougou</span>
            </div>
          </footer>
        </article>
      </section>
    </div>
  );
}
