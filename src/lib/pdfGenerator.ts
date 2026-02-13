// src/lib/pdfGenerator.ts
import jsPDF from 'jspdf';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';
import type { Invoice } from '../types';

/**
 * Generate an invoice PDF
 */
export async function generateInvoicePDF(invoice: Invoice, memberName: string): Promise<Blob> {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', 105, 20, { align: 'center' });

    // Company Info (you can customize this)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Gym Management System', 105, 30, { align: 'center' });
    doc.text('Your Gym Address Here', 105, 35, { align: 'center' });
    doc.text('Phone: +91 XXXXXXXXXX', 105, 40, { align: 'center' });

    // Divider line
    doc.setLineWidth(0.5);
    doc.line(20, 45, 190, 45);

    // Invoice Details
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Invoice Details', 20, 55);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const dateStr = invoice.date?.toDate ? invoice.date.toDate().toLocaleDateString() : new Date().toLocaleDateString();

    doc.text(`Invoice ID: ${invoice.paymentId}`, 20, 65);
    doc.text(`Date: ${dateStr}`, 20, 72);
    doc.text(`Member Name: ${memberName}`, 20, 79);

    // Divider
    doc.line(20, 85, 190, 85);

    // Items Table Header
    doc.setFont('helvetica', 'bold');
    doc.text('Description', 20, 95);
    doc.text('Amount', 160, 95, { align: 'right' });

    // Divider
    doc.setLineWidth(0.3);
    doc.line(20, 97, 190, 97);

    // Items
    doc.setFont('helvetica', 'normal');
    doc.text(`Membership Plan: ${invoice.planName}`, 20, 105);
    doc.text(`₹${invoice.amount.toFixed(2)}`, 190, 105, { align: 'right' });

    // Divider
    doc.line(20, 110, 190, 110);

    // Total
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Total Amount:', 130, 120);
    doc.text(`₹${invoice.amount.toFixed(2)}`, 190, 120, { align: 'right' });

    // Footer
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for your business!', 105, 150, { align: 'center' });
    doc.text('This is a computer-generated invoice.', 105, 155, { align: 'center' });

    // Status
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    if (invoice.status === 'paid') {
        doc.setTextColor(0, 150, 0);
        doc.text('PAID', 105, 165, { align: 'center' });
    } else {
        doc.setTextColor(200, 0, 0);
        doc.text('PENDING', 105, 165, { align: 'center' });
    }

    return doc.output('blob');
}

/**
 * Upload PDF to Firebase Storage
 */
export async function uploadPDFToStorage(pdfBlob: Blob, path: string): Promise<string> {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, pdfBlob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
}

/**
 * Generate and upload invoice PDF
 */
export async function generateAndUploadInvoice(
    invoice: Invoice,
    memberName: string,
    userId: string
): Promise<string> {
    const pdfBlob = await generateInvoicePDF(invoice, memberName);
    const path = `invoices/${userId}/${invoice.id || invoice.paymentId}.pdf`;
    const downloadURL = await uploadPDFToStorage(pdfBlob, path);
    return downloadURL;
}
