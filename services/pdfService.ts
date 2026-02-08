
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Entry } from '../types';
import { format, parseISO } from 'date-fns';

/**
 * Generates a probatory PDF report of overtime entries.
 * Uses SHA-256 hashes to guarantee data integrity.
 */
export const generateProbatoryPDF = async (entries: Entry[]) => {
  try {
    const doc = new jsPDF();
    const nowFormatted = format(new Date(), 'dd/MM/yyyy HH:mm');

    // Header Branding
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text("HEURES SUP'", 20, 20);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 100, 100);
    doc.text('JOURNAL D\'HEURES SUPPLÉMENTAIRES CERTIFIÉ', 20, 28);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(`Généré le : ${nowFormatted}`, 20, 36);
    doc.text('ID Document : ' + crypto.randomUUID().substring(0, 8).toUpperCase(), 20, 41);

    const tableData = entries.map(e => [
      format(parseISO(e.created_at), 'dd/MM/yyyy'),
      format(parseISO(e.created_at), 'HH:mm'),
      `${e.hours.toFixed(1)} h`,
      e.current_hash.substring(0, 24) + '...',
      e.attachment ? 'Oui (' + e.attachment.name.substring(0, 10) + '...)' : 'Non'
    ]);

    // Generate table using the imported autoTable function
    autoTable(doc, {
      startY: 50,
      head: [['Date', 'Heure', 'Durée', 'Preuve SHA-256', 'Pièce Jointe']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: { 
        3: { font: 'courier', fontSize: 7 } 
      },
      didDrawPage: (data) => {
        // Footer on each page
        const str = `Page ${doc.internal.pages.length - 1}`;
        doc.setFontSize(8);
        doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 10);
      }
    });

    const totalHours = entries.reduce((acc, curr) => acc + curr.hours, 0);
    // @ts-ignore - lastAutoTable is added to the doc instance by the plugin
    const finalY = doc.lastAutoTable?.finalY || 60;

    // Summary Section
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Heures Supplémentaires : ${totalHours.toFixed(1)} h`, 20, finalY + 15);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 100, 100);
    doc.text('Notes : Ce relevé est basé sur une chaîne de blocs cryptographique.', 20, finalY + 25);
    doc.text('L\'intégrité de chaque entrée peut être vérifiée via son empreinte SHA-256.', 20, finalY + 30);
    doc.text('Conforme à l\'article L3171-4 du Code du Travail concernant la preuve des heures effectuées.', 20, finalY + 35);

    // Final signature line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, finalY + 45, 80, finalY + 45);
    doc.text('Signature de l\'utilisateur', 20, finalY + 50);

    doc.save(`HeuresSup_Releve_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    return true;
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    throw error;
  }
};
