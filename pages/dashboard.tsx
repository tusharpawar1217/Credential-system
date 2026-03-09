import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [eventName, setEventName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lastCredential, setLastCredential] = useState<{id: string, url: string} | null>(null);
  const [singleEntry, setSingleEntry] = useState({ name: '', email: '', grade: '' });
  const router = useRouter();

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !eventName) return;

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('eventName', eventName);

    try {
      const res = await fetch('/api/certificates/bulk', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMessage(`Success! ${data.count} certificates generated and emailed.`);
      setFile(null);
      setEventName('');
      setLastCredential(null);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/certificates/single', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...singleEntry, eventName }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMessage('Certificate generated and emailed successfully!');
      setLastCredential({ id: data.credentialId, url: `/verify/${data.credentialId}` });
      setSingleEntry({ name: '', email: '', grade: '' });
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <h1 className="text-xl font-bold">DOT Certificate Dashboard</h1>
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-800 font-semibold">
              Dashboard
            </Link>
            <Link href="/certificates" className="text-blue-600 hover:text-blue-800">
              All Certificates
            </Link>
            <Link href="/statistics" className="text-blue-600 hover:text-blue-800">
              Statistics
            </Link>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {message && (
          <div className={`mb-6 p-4 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            <div className="flex items-center justify-between">
              <span>{message}</span>
              <button onClick={() => setMessage('')} className="text-xl font-bold">&times;</button>
            </div>
            {lastCredential && (
              <div className="mt-3 pt-3 border-t border-green-300">
                <p className="font-semibold mb-2">Credential ID: {lastCredential.id}</p>
                <div className="flex gap-2">
                  <a
                    href={lastCredential.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm"
                  >
                    Verify Certificate
                  </a>
                  <Link
                    href="/certificates"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm"
                  >
                    View All Certificates
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Bulk Upload</h2>
            <form onSubmit={handleBulkUpload}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Event Name</label>
                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">CSV File</label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  CSV Format: Name, Email, Grade (or Grade/Role)
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Example: John Doe, john@example.com, Winner
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Generate Certificates'}
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">Single Entry</h2>
            <form onSubmit={handleSingleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Event Name</label>
                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={singleEntry.name}
                  onChange={(e) => setSingleEntry({ ...singleEntry, name: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={singleEntry.email}
                  onChange={(e) => setSingleEntry({ ...singleEntry, email: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-700 mb-2">Grade/Role</label>
                <input
                  type="text"
                  value={singleEntry.grade}
                  onChange={(e) => setSingleEntry({ ...singleEntry, grade: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="Winner, Participant, etc."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Generate Certificate'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
