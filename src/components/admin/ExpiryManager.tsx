// src/components/admin/ExpiryManager.tsx
import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { sendSMS, sendWhatsApp, replaceTemplateVariables, getDefaultTemplates } from '../../lib/messaging';
import type { UserProfile } from '../../types';
import { Calendar, Send, MessageSquare, AlertCircle } from 'lucide-react';

export default function ExpiryManager() {
    const [members, setMembers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | '30days' | '7days' | 'expired'>('all');
    const [sending, setSending] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const q = query(
                collection(db, 'users'),
                where('role', '==', 'member'),
                where('membership.status', '==', 'active')
            );
            const snapshot = await getDocs(q);
            const loadedMembers = snapshot.docs.map(doc => ({
                ...doc.data()
            })) as UserProfile[];

            setMembers(loadedMembers);
        } catch (error) {
            console.error('Error loading members:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateDaysUntilExpiry = (member: UserProfile) => {
        if (!member.membership?.startDate || !member.membership?.planDuration) return null;

        const start = member.membership.startDate instanceof Timestamp
            ? member.membership.startDate.toDate()
            : new Date();

        let daysToAdd = 30;
        const durationStr = member.membership.planDuration || "1 Month";
        if (durationStr.includes("3")) daysToAdd = 90;
        if (durationStr.includes("6")) daysToAdd = 180;
        if (durationStr.includes("Year")) daysToAdd = 365;

        const expiryDate = new Date(start);
        expiryDate.setDate(start.getDate() + daysToAdd);

        const today = new Date();
        const diffTime = expiryDate.getTime() - today.getTime();
        const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        return { daysLeft, expiryDate };
    };

    const getFilteredMembers = () => {
        return members.filter(member => {
            const expiry = calculateDaysUntilExpiry(member);
            if (!expiry) return false;

            switch (filter) {
                case '30days':
                    return expiry.daysLeft <= 30 && expiry.daysLeft > 7;
                case '7days':
                    return expiry.daysLeft <= 7 && expiry.daysLeft > 0;
                case 'expired':
                    return expiry.daysLeft <= 0;
                default:
                    return expiry.daysLeft <= 30;
            }
        });
    };

    const handleSendMessage = async (member: UserProfile, channel: 'sms' | 'whatsapp') => {
        if (!member.mobile) {
            alert('Member does not have a mobile number on file.');
            return;
        }

        setSending({ ...sending, [member.uid]: true });

        try {
            const templates = getDefaultTemplates();
            const expiry = calculateDaysUntilExpiry(member);
            const message = replaceTemplateVariables(
                expiry && expiry.daysLeft <= 0 ? templates.expired.content : templates.expiryWarning.content,
                {
                    name: member.displayName || 'Member',
                    planName: member.membership?.plan || 'Membership',
                    expiryDate: expiry?.expiryDate.toLocaleDateString() || 'N/A'
                }
            );

            const success = channel === 'sms'
                ? await sendSMS(member.mobile, message)
                : await sendWhatsApp(member.mobile, message);

            if (success) {
                alert(`Message sent successfully via ${channel.toUpperCase()}!`);
            } else {
                alert('Failed to send message. Please try again.');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Error sending message.');
        } finally {
            setSending({ ...sending, [member.uid]: false });
        }
    };

    const filteredMembers = getFilteredMembers();

    if (loading) {
        return (
            <div className="p-8">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Calendar className="w-6 h-6 text-orange-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Membership Expiry Management</h2>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                    >
                        Next 30 Days ({members.filter(m => {
                            const e = calculateDaysUntilExpiry(m);
                            return e && e.daysLeft <= 30;
                        }).length})
                    </button>
                    <button
                        onClick={() => setFilter('7days')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === '7days' ? 'bg-orange-600 text-white' : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            }`}
                    >
                        Next 7 Days ({members.filter(m => {
                            const e = calculateDaysUntilExpiry(m);
                            return e && e.daysLeft <= 7 && e.daysLeft > 0;
                        }).length})
                    </button>
                    <button
                        onClick={() => setFilter('expired')}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'expired' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                    >
                        Expired ({members.filter(m => {
                            const e = calculateDaysUntilExpiry(m);
                            return e && e.daysLeft <= 0;
                        }).length})
                    </button>
                </div>
            </div>

            {/* Members Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {filteredMembers.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <AlertCircle className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <p className="font-medium">No members in this category</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-gray-600">
                            <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-500">
                                <tr>
                                    <th className="px-6 py-3">Member Name</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Mobile</th>
                                    <th className="px-6 py-3">Plan</th>
                                    <th className="px-6 py-3">Expiry Date</th>
                                    <th className="px-6 py-3">Days Left</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredMembers.map((member) => {
                                    const expiry = calculateDaysUntilExpiry(member);
                                    return (
                                        <tr key={member.uid} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">
                                                {member.displayName || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4">{member.email}</td>
                                            <td className="px-6 py-4">{member.mobile || 'N/A'}</td>
                                            <td className="px-6 py-4">{member.membership?.plan || 'N/A'}</td>
                                            <td className="px-6 py-4">
                                                {expiry?.expiryDate.toLocaleDateString() || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${!expiry || expiry.daysLeft <= 0
                                                        ? 'bg-red-100 text-red-800'
                                                        : expiry.daysLeft <= 7
                                                            ? 'bg-orange-100 text-orange-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {expiry ? (expiry.daysLeft <= 0 ? 'EXPIRED' : `${expiry.daysLeft} days`) : 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex gap-2 justify-end">
                                                    <button
                                                        onClick={() => handleSendMessage(member, 'sms')}
                                                        disabled={sending[member.uid] || !member.mobile}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <Send className="w-3 h-3" />
                                                        SMS
                                                    </button>
                                                    <button
                                                        onClick={() => handleSendMessage(member, 'whatsapp')}
                                                        disabled={sending[member.uid] || !member.mobile}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <MessageSquare className="w-3 h-3" />
                                                        WhatsApp
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
