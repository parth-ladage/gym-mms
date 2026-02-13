// src/components/member/InvoiceSection.tsx
import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { generateAndUploadInvoice } from '../../lib/pdfGenerator';
import type { Invoice } from '../../types';
import { FileText, Download } from 'lucide-react';

export default function InvoiceSection() {
    const { user, userProfile } = useAuth();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;

        const fetchInvoices = async () => {
            try {
                const q = query(
                    collection(db, 'users', user.uid, 'invoices'),
                    orderBy('date', 'desc'),
                    limit(10)
                );
                const snapshot = await getDocs(q);
                const loadedInvoices = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Invoice[];
                setInvoices(loadedInvoices);
            } catch (error) {
                console.error('Error loading invoices:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInvoices();
    }, [user]);

    const handleDownload = async (invoice: Invoice) => {
        if (!user || !userProfile) return;
        setDownloading(invoice.id);

        try {
            let pdfUrl = invoice.pdfUrl;

            // Generate PDF if not already generated
            if (!pdfUrl) {
                pdfUrl = await generateAndUploadInvoice(
                    invoice,
                    userProfile.displayName || 'Member',
                    user.uid
                );
            }

            // Open PDF in new tab
            window.open(pdfUrl, '_blank');
        } catch (error) {
            console.error('Error downloading invoice:', error);
            alert('Failed to download invoice. Please try again.');
        } finally {
            setDownloading(null);
        }
    };

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-20 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
                <FileText className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-bold text-gray-800">Invoices</h3>
            </div>

            {invoices.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No invoices found</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-500">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Plan</th>
                                <th className="px-6 py-3">Amount</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoices.map((invoice) => (
                                <tr key={invoice.id} className="hover:bg-yellow-50/30 transition-colors">
                                    <td className="px-6 py-4 font-medium">
                                        {invoice.date?.toDate ? invoice.date.toDate().toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-gray-900 font-bold">{invoice.planName}</td>
                                    <td className="px-6 py-4">₹{invoice.amount}</td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            {invoice.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleDownload(invoice)}
                                            disabled={downloading === invoice.id}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 rounded-lg transition-colors disabled:opacity-50"
                                        >
                                            {downloading === invoice.id ? (
                                                'Generating...'
                                            ) : (
                                                <>
                                                    <Download className="w-4 h-4" />
                                                    Download
                                                </>
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
