import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { NotoSansDevanagari } from '../../../assets/pdfFont/FontSupport';

@Injectable({
  providedIn: 'root'
})
export class PdfExportService {

  constructor() { }

  exportAsPdfFile(data: any[], fileName: string, titleOfPDF: string): void {
    const doc = new jsPDF();

    // Add title
    doc.text(titleOfPDF, 14, 16);

    // Add the custom font to jsPDF
    // Add font file to Virtual File System
    doc.addFileToVFS('pdfFont/NotoSansDevanagari.ttf', NotoSansDevanagari);

    // Register font
    doc.addFont('pdfFont/NotoSansDevanagari.ttf', 'NotoSansDevanagari', 'normal');

    // Define the styles for header and columns
    const headStyles = {
      fillColor: [40, 167, 69], // blue color for header background
      textColor: [255, 255, 255], // white color for header text
      font: 'NotoSansDevanagari' // Use custom font
    };

    // Define column styles for specific columns
    const columnStyles = {
      // 0: { fillColor: [255, 0, 0], textColor: [255, 255, 255] }, // red background with white text for first column
      // 1: { fillColor: [0, 255, 0], textColor: [0, 0, 0] },       // green background with black text for second column
      // 2: { fillColor: [0, 0, 255], textColor: [255, 255, 255] }  // blue background with white text for third column
    };

    // Add table
    (doc as any).autoTable({
      head: [Object.keys(data[0])],
      body: data.map(item => Object.values(item)),
      startY: 20,
      headStyles: headStyles,
      columnStyles: columnStyles,
      styles: { overflow: 'linebreak' }, // Ensures text breaks into new line if it's too long
      theme: 'grid',
      didDrawCell: (data) => {
        // Auto-adjust column width based on content
        if (data.column.index === 1) { // Apply to specific column, if needed
          data.cell.styles.cellWidth = 'wrap';
        }
      }
    });

    // Save the PDF
    doc.save(`${fileName}_export_${new Date().getTime()}.pdf`);
  }
}
