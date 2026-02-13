// src/components/member/DietPlanSection.tsx
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import type { DietPlan } from '../../types';
import { Apple, Download, FileText } from 'lucide-react';

export default function DietPlanSection() {
    const { user } = useAuth();
    const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchDietPlan = async () => {
            try {
                const dietPlanDoc = await getDoc(doc(db, 'users', user.uid, 'dietPlan', 'current'));
                if (dietPlanDoc.exists()) {
                    setDietPlan({ id: dietPlanDoc.id, ...dietPlanDoc.data() } as DietPlan);
                }
            } catch (error) {
                console.error('Error loading diet plan:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDietPlan();
    }, [user]);

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-32 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50 flex items-center gap-3">
                <Apple className="w-5 h-5 text-green-600" />
                <h3 className="text-lg font-bold text-gray-800">Your Diet Plan</h3>
            </div>

            {!dietPlan ? (
                <div className="p-8 text-center">
                    <Apple className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 mb-2 font-medium">No diet plan assigned yet</p>
                    <p className="text-sm text-gray-400">Your coach will assign a personalized diet plan soon.</p>
                </div>
            ) : (
                <div className="p-6 space-y-4">
                    <div>
                        <h4 className="text-xl font-bold text-gray-900 mb-2">{dietPlan.title}</h4>
                        <p className="text-sm text-gray-500 mb-4">{dietPlan.description}</p>
                    </div>

                    {dietPlan.textContent && (
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="prose prose-sm max-w-none">
                                <pre className="whitespace-pre-wrap font-sans text-gray-700">
                                    {dietPlan.textContent}
                                </pre>
                            </div>
                        </div>
                    )}

                    {dietPlan.pdfUrl && (
                        <div className="flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-yellow-600" />
                                <div>
                                    <p className="font-medium text-gray-900">Detailed Diet Plan PDF</p>
                                    <p className="text-xs text-gray-500">Download for offline access</p>
                                </div>
                            </div>
                            <a
                                href={dietPlan.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 transition-colors"
                            >
                                <Download className="w-4 h-4" />
                                Download PDF
                            </a>
                        </div>
                    )}

                    <div className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                        Uploaded on: {dietPlan.uploadedAt?.toDate ? dietPlan.uploadedAt.toDate().toLocaleDateString() : 'N/A'}
                    </div>
                </div>
            )}
        </div>
    );
}
