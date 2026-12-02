import type { jsPDF } from 'jspdf';
import type { NegotiationPaymentReceipt } from './api';
import { company } from '../data/company';
import { optimizeDocumentImageData } from './invoicePdf';

const money = (amount: number) => new Intl.NumberFormat('fr-FR').format(amount);

const paymentLabels: Record<string, string> = {
  card: 'Carte bancaire',
  moov_money: 'Moov Money',
  orange_money: 'Orange Money',
  telecel_money: 'Telecel Money',
};

export async function downloadPaymentReceiptPdf(receipt: NegotiationPaymentReceipt): Promise<void> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const pageWidth = 210;
  const logo = await optimizeDocumentImageData('/images/logo/logo.png', 720, '#07376e');
  const paidAt = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(receipt.paid_at));
  const location = [receipt.customer_city, company.country].filter(Boolean).join(', ');

  pdf.setFillColor(7, 55, 110);
  pdf.rect(0, 0, pageWidth, 47, 'F');
  pdf.addImage(logo, 'JPEG', margin, 8, 32, 27);
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text(company.name, 54, 17);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text('Vente · Importation · Exportation automobile', 54, 24);
  pdf.text(`Ouagadougou, ${company.country} · ${company.phone.primary}`, 54, 31);
  pdf.setFillColor(213, 160, 49);
  pdf.rect(0, 45, pageWidth, 2, 'F');

  pdf.setFillColor(237, 245, 255);
  pdf.roundedRect(margin, 55, pageWidth - margin * 2, 34, 3, 3, 'F');
  pdf.setTextColor(7, 55, 110);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.text('REÇU DE PAIEMENT', margin + 5, 65);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(`N° Reçu : ${receipt.receipt_reference}`, margin + 5, 73);
  pdf.text(`N° Commande : ${receipt.order_reference}`, margin + 5, 80);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text(`${money(receipt.amount)} FCFA`, 191, 67, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text(`Confirmé le ${paidAt}`, 191, 76, { align: 'right' });

  pdf.setTextColor(23, 45, 72);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('CLIENT', margin, 102);
  pdf.text('PAIEMENT', 111, 102);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.text(receipt.customer_name, margin, 110);
  pdf.text(receipt.customer_email, margin, 117);
  pdf.text(receipt.customer_phone || 'Téléphone non renseigné', margin, 124);
  pdf.text(location || company.country, margin, 131);
  pdf.text(`Moyen : ${paymentLabels[receipt.payment_method] ?? receipt.payment_method}`, 111, 110);
  pdf.text('État : Paiement confirmé', 111, 117);
  pdf.text(`Montant reçu : ${money(receipt.amount)} FCFA`, 111, 124);

  autoTable(pdf, {
    startY: 142,
    margin: { left: margin, right: margin, bottom: 20 },
    head: [['#', 'Désignation', 'Quantité', 'Prix unitaire (FCFA)', 'Montant (FCFA)']],
    body: receipt.items.length
      ? receipt.items.map((item, index) => [
        String(index + 1),
        item.name,
        String(item.quantity),
        money(item.unit_price),
        money(item.quantity * item.unit_price),
      ])
      : [['1', 'Commande', '1', money(receipt.amount), money(receipt.amount)]],
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.5, textColor: [23, 45, 72], lineColor: [213, 222, 234] },
    headStyles: { fillColor: [7, 55, 110], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [237, 245, 255] },
    columnStyles: {
      0: { cellWidth: 9 },
      2: { cellWidth: 19, halign: 'center' },
      3: { cellWidth: 34, halign: 'right' },
      4: { cellWidth: 34, halign: 'right' },
    },
  });

  const tableEndY = (pdf as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 152;
  let totalY = tableEndY + 9;
  if (totalY + 45 > 280) {
    pdf.addPage();
    totalY = 18;
  }
  pdf.setFillColor(237, 245, 255);
  pdf.roundedRect(111, totalY, 85, 17, 2, 2, 'F');
  pdf.setTextColor(7, 55, 110);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('TOTAL REÇU', 116, totalY + 10);
  pdf.text(`${money(receipt.amount)} FCFA`, 191, totalY + 10, { align: 'right' });

  pdf.setTextColor(90, 101, 116);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.text(
    'Ce reçu est émis après vérification et confirmation manuelle du paiement par SAY AUTO SERVICE.',
    margin,
    totalY + 31,
    { maxWidth: pageWidth - margin * 2 },
  );
  pdf.setFontSize(7);
  pdf.text(`${company.name} · ${company.phone.primary} · ${company.country}`, pageWidth / 2, 287, { align: 'center' });

  const safeReference = receipt.receipt_reference.replace(/[^a-zA-Z0-9-]/g, '-');
  pdf.save(`${safeReference}.pdf`);
}
