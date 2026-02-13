// src/pages/TestPage.tsx
// Simple test page to verify routing works
export default function TestPage() {
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
            <div className="bg-white rounded-xl shadow-xl p-8 max-w-2xl w-full">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">🧪 Gym MMS - Test Page</h1>

                <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h2 className="font-bold text-green-900 mb-2">✅ Application is Running!</h2>
                        <p className="text-sm text-green-700">If you can see this page, your dev server is working correctly.</p>
                    </div>

                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h2 className="font-bold text-blue-900 mb-2">📍 Navigation</h2>
                        <div className="space-y-2 text-sm text-blue-700">
                            <p><strong>Home:</strong> <a href="/" className="underline text-blue-600">http://localhost:5173/</a></p>
                            <p><strong>Login:</strong> <a href="/login" className="underline text-blue-600">http://localhost:5173/login</a></p>
                            <p><strong>Member Dashboard:</strong> <a href="/member" className="underline text-blue-600">http://localhost:5173/member</a> (requires login with role='member')</p>
                            <p><strong>Admin Panel:</strong> <a href="/admin" className="underline text-blue-600">http://localhost:5173/admin</a> (requires login with role='admin')</p>
                        </div>
                    </div>

                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <h2 className="font-bold text-yellow-900 mb-2">🔑 Getting Started</h2>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-700">
                            <li>Go to <a href="/login" className="underline font-medium text-yellow-800">/login</a></li>
                            <li>Create an account (sign up)</li>
                            <li>After signup, go to Firebase Console</li>
                            <li>In Firestore, find your user document</li>
                            <li>Add field: <code className="bg-yellow-100 px-1 rounded">role</code> with value <code className="bg-yellow-100 px-1 rounded">"member"</code> or <code className="bg-yellow-100 px-1 rounded">"admin"</code></li>
                            <li>Logout and login again</li>
                            <li>You should now be redirected to the correct dashboard!</li>
                        </ol>
                    </div>

                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                        <h2 className="font-bold text-purple-900 mb-2">📦 New Features Added</h2>
                        <ul className="list-disc list-inside space-y-1 text-sm text-purple-700">
                            <li>Member Dashboard: Invoice viewing, Diet Plans, Notifications</li>
                            <li>Admin Panel: Expiry Management with SMS/WhatsApp</li>
                            <li>Admin Panel: Content Manager (Testimonials, Contact Requests)</li>
                            <li>Firebase Functions: Birthday automation</li>
                        </ul>
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200">
                    <p className="text-sm text-gray-500 text-center">
                        Built with React + TypeScript + Firebase + Tailwind CSS
                    </p>
                </div>
            </div>
        </div>
    );
}
