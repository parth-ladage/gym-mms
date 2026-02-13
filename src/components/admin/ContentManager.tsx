// src/components/admin/ContentManager.tsx
import { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../../lib/firebase';
import type { Testimonial, GalleryImage, ContactRequest, TrialBooking } from '../../types';
import { Layout, MessageSquare, Image as ImageIcon, Mail, Calendar, Plus, Edit, Trash2, X } from 'lucide-react';

export default function ContentManager() {
    const [activeTab, setActiveTab] = useState<'testimonials' | 'gallery' | 'contacts' | 'trials'>('testimonials');

    const tabs = [
        { id: 'testimonials' as const, label: 'Testimonials', icon: MessageSquare },
        { id: 'gallery' as const, label: 'Gallery', icon: ImageIcon },
        { id: 'contacts' as const, label: 'Contact Requests', icon: Mail },
        { id: 'trials' as const, label: 'Trial Bookings', icon: Calendar },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Layout className="w-6 h-6 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-900">Content Management</h2>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 border-b border-gray-200">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-3 font-medium transition-all ${activeTab === tab.id
                                    ? 'border-b-2 border-purple-600 text-purple-600'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                {activeTab === 'testimonials' && <TestimonialsManager />}
                {activeTab === 'gallery' && <GalleryManager />}
                {activeTab === 'contacts' && <ContactRequestsManager />}
                {activeTab === 'trials' && <TrialBookingsManager />}
            </div>
        </div>
    );
}

// TESTIMONIALS MANAGER
function TestimonialsManager() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', text: '', rating: 5 });
    const [imageFile, setImageFile] = useState<File | null>(null);

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const fetchTestimonials = async () => {
        const snapshot = await getDocs(collection(db, 'testimonials'));
        setTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Testimonial[]);
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            let imageUrl = '';

            if (imageFile) {
                const storageRef = ref(storage, `testimonials/${Date.now()}_${imageFile.name}`);
                await uploadBytes(storageRef, imageFile);
                imageUrl = await getDownloadURL(storageRef);
            }

            await addDoc(collection(db, 'testimonials'), {
                ...formData,
                imageUrl,
                createdAt: Timestamp.now()
            });

            setIsModalOpen(false);
            setFormData({ name: '', text: '', rating: 5 });
            setImageFile(null);
            fetchTestimonials();
        } catch (error) {
            console.error('Error adding testimonial:', error);
            alert('Failed to add testimonial');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this testimonial?')) return;
        await deleteDoc(doc(db, 'testimonials', id));
        fetchTestimonials();
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading...</div>;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Testimonials</h3>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Add Testimonial
                </button>
            </div>

            {testimonials.length === 0 ? (
                <p className="p-8 text-center text-gray-400">No testimonials yet</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {testimonials.map((testimonial) => (
                        <div key={testimonial.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    {testimonial.imageUrl && (
                                        <img src={testimonial.imageUrl} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                                    )}
                                    <div>
                                        <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                                        <div className="text-yellow-500">{'★'.repeat(testimonial.rating)}</div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDelete(testimonial.id)}
                                    className="text-red-500 hover:text-red-700 p-1"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-sm text-gray-600 italic">"{testimonial.text}"</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-lg">Add Testimonial</h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-gray-100 rounded">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Testimonial Text</label>
                                <textarea
                                    value={formData.text}
                                    onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                    rows={4}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                                <select
                                    value={formData.rating}
                                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                                >
                                    {[1, 2, 3, 4, 5].map(r => <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Profile Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50">
                                    Cancel
                                </button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700">
                                    Add
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// GALLERY MANAGER (Simplified)
function GalleryManager() {
    return (
        <div className="p-8 text-center text-gray-400">
            <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>Gallery manager coming soon</p>
            <p className="text-sm mt-2">Upload and manage gym photos</p>
        </div>
    );
}

// CONTACT REQUESTS MANAGER
function ContactRequestsManager() {
    const [contacts, setContacts] = useState<ContactRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        const snapshot = await getDocs(collection(db, 'contactRequests'));
        setContacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ContactRequest[]);
        setLoading(false);
    };

    const updateStatus = async (id: string, status: ContactRequest['status']) => {
        await updateDoc(doc(db, 'contactRequests', id), { status });
        fetchContacts();
    };

    if (loading) return <div className="p-8 text-center text-gray-400">Loading...</div>;

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Contact Requests</h3>
            {contacts.length === 0 ? (
                <p className="p-8 text-center text-gray-400">No contact requests</p>
            ) : (
                <div className="space-y-3">
                    {contacts.map((contact) => (
                        <div key={contact.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-bold text-gray-900">{contact.name}</h4>
                                    <p className="text-sm text-gray-500">{contact.email}</p>
                                </div>
                                <select
                                    value={contact.status}
                                    onChange={(e) => updateStatus(contact.id, e.target.value as ContactRequest['status'])}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium ${contact.status === 'new' ? 'bg-blue-100 text-blue-800' :
                                            contact.status === 'responded' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                        }`}
                                >
                                    <option value="new">New</option>
                                    <option value="responded">Responded</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>
                            <p className="text-gray-600 text-sm">{contact.message}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// TRIAL BOOKINGS MANAGER (Simplified)
function TrialBookingsManager() {
    return (
        <div className="p-8 text-center text-gray-400">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p>Trial bookings manager coming soon</p>
            <p className="text-sm mt-2">Manage free trial booking requests</p>
        </div>
    );
}
