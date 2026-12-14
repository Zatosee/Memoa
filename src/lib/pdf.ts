import { jsPDF } from 'jspdf';
import type { Stats } from '../metier/synthese';
import { CATEGORIES } from './categories';
import { formatDuration } from '../metier/dates';

interface PdfData {
  titre: string;
  periode: string;
  auteur: string;
  entreprise: string;
  contenu: string;
  stats?: Stats;
}

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Export PDF généré dans le navigateur (jsPDF), sans serveur. */
export function exporterPdf({ titre, periode, auteur, entreprise, contenu, stats }: PdfData) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 18;
  let y = 0;

  doc.setFillColor(11, 27, 63);
  doc.rect(0, 0, W, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Memoa', M, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(titre, M, 24);
  doc.setFontSize(9);
  doc.text(periode, W - M, 24, { align: 'right' });

  y = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(`${auteur}${entreprise ? ' · ' + entreprise : ''}`, M, y);
  y += 10;

  if (stats) {
    const cards = [
      ['Heures renseignées', formatDuration(stats.totalMin)],
      ['Activités', String(stats.activites.length)],
      ['Jours renseignés', `${stats.joursRenseignes} / ${stats.joursAttendus}`],
      ['Outils utilisés', String(stats.parOutil.length)],
    ];
    const cw = (W - 2 * M - 9) / 4;
    cards.forEach(([label, value], i) => {
      const x = M + i * (cw + 3);
      doc.setDrawColor(227, 232, 240);
      doc.roundedRect(x, y, cw, 18, 2, 2, 'S');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(value, x + 4, y + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(label, x + 4, y + 14);
      doc.setTextColor(15, 23, 42);
    });
    y += 26;

    if (stats.parCategorie.length) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Répartition par catégorie', M, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      for (const c of stats.parCategorie) {
        const info = CATEGORIES[c.categorie];
        doc.text(info.label, M, y + 3);
        doc.setFillColor(245, 247, 251);
        doc.rect(M + 38, y, 100, 3.5, 'F');
        doc.setFillColor(...hexToRgb(info.hex));
        doc.rect(M + 38, y, Math.max(1, 100 * c.part), 3.5, 'F');
        doc.text(`${formatDuration(c.minutes)} · ${Math.round(c.part * 100)} %`, W - M, y + 3, { align: 'right' });
        y += 7;
      }
      y += 4;
    }
  }

  const titres = new Set(['Résumé', 'Réalisations principales', 'Répartition du temps', 'Points à aborder avec le tuteur']);
  for (const ligne of contenu.split('\n')) {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    if (!ligne.trim()) {
      y += 3;
      continue;
    }
    const estTitre = titres.has(ligne.trim());
    doc.setFont('helvetica', estTitre ? 'bold' : 'normal');
    doc.setFontSize(estTitre ? 11 : 10);
    const wrapped = doc.splitTextToSize(ligne, W - 2 * M) as string[];
    for (const w of wrapped) {
      if (y > 285) {
        doc.addPage();
        y = 20;
      }
      doc.text(w, M, y);
      y += estTitre ? 6 : 5;
    }
  }

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Généré avec Memoa le ${new Date().toLocaleDateString('fr-FR')}`, M, 292);

  const nom = `memoa-synthese-${periode.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.pdf`;
  doc.save(nom);
}
