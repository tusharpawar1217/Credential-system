import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import Footer from '../components/Footer';

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [eventName, setEventName] = useState('');
  const [certificateType, setCertificateType] = useState<'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT'>('APPRECIATION');
  const [category, setCategory] = useState<'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'>('TECHNICAL');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lastCredential, setLastCredential] = useState<{id: string, url: string} | null>(null);
  const [singleEntry, setSingleEntry] = useState({ name: '', email: '', grade: '' });
  const [organizerEntry, setOrganizerEntry] = useState({ name: '', email: '', role: '', eventName: '' });

  // Predefined organizer roles
  const organizerRoles = [
    'Tech Lead',
    'Core Team Coordinator', 
    'Faculty Coordinator',
    'Volunteer',
    'Course Coordinator',
    'Class Coordinator',
    'Event Coordinator',
    'Technical Head',
    'Cultural Head',
    'Cultural Coordinator',
    'Sports Head',
    'Sports Coordinator',
    'Marketing Head',
    'Marketing Coordinator',
    'Team Lead',
    'Assistant Coordinator',
    'Administration Coordinator',
    'Administration Team Lead',
    'Administration Assistant'
  ];
  const [activeTab, setActiveTab] = useState<'participants' | 'organizers'>('participants');
  const [participantSubTab, setParticipantSubTab] = useState<'single' | 'bulk'>('single');
  const [organizerSubTab, setOrganizerSubTab] = useState<'single' | 'bulk'>('single');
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
    formData.append('certificateType', certificateType);
    formData.append('category', category);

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
        body: JSON.stringify({ 
          ...singleEntry, 
          eventName,
          certificateType,
          category
        }),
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

  const handleOrganizerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/certificates/organizer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...organizerEntry,
          category
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMessage('Organizer certificate generated and emailed successfully!');
      setLastCredential({ id: data.credentialId, url: `/verify/${data.credentialId}` });
      setOrganizerEntry({ name: '', email: '', role: '', eventName: '' });
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleOrganizerBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !category) return;

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    try {
      const res = await fetch('/api/certificates/organizer-bulk', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setMessage(`Success! ${data.count} organizer certificates generated and emailed.`);
      setFile(null);
      setLastCredential(null);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className="flex items-center gap-3">
                <Image src="/dot-logo.png" alt="DOT Logo" width={40} height={40} className="object-contain mix-blend-multiply" />
                <div>
                  <h1 className="text-xl font-bold gradient-text">DOT Certificate Dashboard</h1>
                  <p className="text-xs text-gray-600">Admin Portal</p>
                </div>
              </div>
              <div className="hidden md:flex items-center space-x-1">
                <Link href="/dashboard" className="nav-link-active px-4 py-2 rounded-lg bg-teal-50">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  Dashboard
                </Link>
                <Link href="/certificates" className="nav-link px-4 py-2 rounded-lg hover:bg-gray-50">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Certificates
                </Link>
                <Link href="/statistics" className="nav-link px-4 py-2 rounded-lg hover:bg-gray-50">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Statistics
                </Link>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-danger flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 rounded-xl shadow-lg animate-slide-down ${message.includes('Error') ? 'bg-red-50 border-l-4 border-red-500' : 'bg-green-50 border-l-4 border-green-500'}`}>
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start">
                  {message.includes('Error') ? (
                    <svg className="w-6 h-6 text-red-600 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 text-green-600 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                  <div>
                    <p className={`font-semibold ${message.includes('Error') ? 'text-red-800' : 'text-green-800'}`}>
                      {message}
                    </p>
                    {lastCredential && (
                      <div className="mt-4 pt-4 border-t border-green-200">
                        <p className="text-sm text-green-700 mb-3">
                          <span className="font-semibold">Credential ID:</span> <span className="font-mono">{lastCredential.id}</span>
                        </p>
                        <div className="flex gap-3">
                          <a
                            href={lastCredential.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Verify Certificate
                          </a>
                          <Link
                            href="/certificates"
                            className="inline-flex items-center bg-white text-green-600 border-2 border-green-600 px-4 py-2 rounded-lg hover:bg-green-50 transition text-sm font-medium"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            View All
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => setMessage('')} className="text-gray-400 hover:text-gray-600 transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="card p-8">
          {/* Tab Switcher */}
          <div className="flex items-center justify-center mb-8">
            <div className="inline-flex bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setActiveTab('participants')}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeTab === 'participants'
                    ? 'bg-white text-teal-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Participant Certificates
              </button>
              <button
                onClick={() => setActiveTab('organizers')}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeTab === 'organizers'
                    ? 'bg-white text-purple-600 shadow-md'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Organizer Certificates
              </button>
            </div>
          </div>

          {/* Participant Certificates */}
          {activeTab === 'participants' && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4">
                  <svg className="w-12 h-12 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Participant Certificates</h2>
                <p className="text-gray-600">Generate certificates for event participants and winners</p>
              </div>

              {/* Participant Sub-tabs */}
              <div className="flex items-center justify-center mb-8">
                <div className="inline-flex bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setParticipantSubTab('single')}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      participantSubTab === 'single'
                        ? 'bg-white text-teal-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Single Certificate
                  </button>
                  <button
                    onClick={() => setParticipantSubTab('bulk')}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      participantSubTab === 'bulk'
                        ? 'bg-white text-teal-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Bulk Upload
                  </button>
                </div>
              </div>

              {/* Single Participant Form */}
              {participantSubTab === 'single' && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4">
                  <svg className="w-12 h-12 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Generate Single Certificate</h2>
                <p className="text-gray-600">Create and email a certificate to one recipient</p>
              </div>

              <form onSubmit={handleSingleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Certificate Type</label>
                    <select
                      value={certificateType}
                      onChange={(e) => setCertificateType(e.target.value as 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT')}
                      className="input-field"
                      required
                    >
                      <option value="APPRECIATION">Certificate of Appreciation</option>
                      <option value="PARTICIPATION">Certificate of Participation</option>
                      <option value="ACHIEVEMENT">Certificate of Achievement</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Event Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING')}
                      className="input-field"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Event Name</label>
                  <input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className="input-field"
                    placeholder="e.g., Web Development Competition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Recipient Name</label>
                  <input
                    type="text"
                    value={singleEntry.name}
                    onChange={(e) => setSingleEntry({ ...singleEntry, name: e.target.value })}
                    className="input-field"
                    placeholder="e.g., John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
                  <input
                    type="email"
                    value={singleEntry.email}
                    onChange={(e) => setSingleEntry({ ...singleEntry, email: e.target.value })}
                    className="input-field"
                    placeholder="e.g., john@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Grade/Achievement</label>
                  <select
                    value={singleEntry.grade}
                    onChange={(e) => setSingleEntry({ ...singleEntry, grade: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Select Achievement</option>
                    <option value="Winner">Winner</option>
                    <option value="First Prize">First Prize</option>
                    <option value="Second Prize">Second Prize</option>
                    <option value="Third Prize">Third Prize</option>
                    <option value="Runner-up">Runner-up</option>
                    <option value="Participant">Participant</option>
                    <option value="Excellence">Excellence</option>
                    <option value="Outstanding Performance">Outstanding Performance</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="spinner mr-2 inline-block"></div>
                      Generating Certificate...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Generate & Email Certificate
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

              {/* Bulk Participant Form */}
              {participantSubTab === 'bulk' && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-br from-blue-100 to-indigo-100 p-4 rounded-full mb-4">
                  <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Bulk Certificate Generation</h2>
                <p className="text-gray-600">Upload a CSV file to generate multiple certificates at once</p>
              </div>

              <form onSubmit={handleBulkUpload} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Certificate Type</label>
                    <select
                      value={certificateType}
                      onChange={(e) => setCertificateType(e.target.value as 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT')}
                      className="input-field"
                      required
                    >
                      <option value="APPRECIATION">Certificate of Appreciation</option>
                      <option value="PARTICIPATION">Certificate of Participation</option>
                      <option value="ACHIEVEMENT">Certificate of Achievement</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Event Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING')}
                      className="input-field"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Event Name</label>
                  <input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className="input-field"
                    placeholder="e.g., Web Development Competition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">CSV or Excel File</label>
                  <div className="relative">
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="csv-upload"
                      required
                    />
                    <label
                      htmlFor="csv-upload"
                      className="flex items-center justify-center w-full px-6 py-8 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-teal-500 hover:bg-teal-50 transition-all"
                    >
                      <div className="text-center">
                        <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        {file ? (
                          <p className="text-teal-600 font-semibold">{file.name}</p>
                        ) : (
                          <>
                            <p className="text-gray-600 font-medium">Click to upload CSV or Excel file</p>
                            <p className="text-sm text-gray-500 mt-1">or drag and drop</p>
                          </>
                        )}
                      </div>
                    </label>
                  </div>
                  <div className="mt-3 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm font-semibold text-blue-800 mb-2">File Format:</p>
                    <p className="text-sm text-blue-700 font-mono">Name, Email, Grade</p>
                    <p className="text-xs text-blue-600 mt-2">Example: John Doe, john@example.com, Winner</p>
                    <p className="text-xs text-blue-600 mt-1">Supported: CSV, Excel (.xlsx, .xls)</p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="spinner mr-2 inline-block"></div>
                      Processing Certificates...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      Generate All Certificates
                    </>
                  )}
                </button>
              </form>
            </div>
              )}
            </div>
          )}

          {/* Organizer Certificates */}
          {activeTab === 'organizers' && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              <div className="text-center mb-8">
                <div className="inline-block bg-gradient-to-br from-purple-100 to-pink-100 p-4 rounded-full mb-4">
                  <svg className="w-12 h-12 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Organizer Appreciation Certificate</h2>
                <p className="text-gray-600">For coordinators, volunteers, and organizing team members</p>
              </div>

              {/* Organizer Sub-tabs */}
              <div className="flex items-center justify-center mb-8">
                <div className="inline-flex bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setOrganizerSubTab('single')}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      organizerSubTab === 'single'
                        ? 'bg-white text-purple-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Single Certificate
                  </button>
                  <button
                    onClick={() => setOrganizerSubTab('bulk')}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      organizerSubTab === 'bulk'
                        ? 'bg-white text-purple-600 shadow-md'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Bulk Upload
                  </button>
                </div>
              </div>

              {/* Single Organizer Form */}
              {organizerSubTab === 'single' && (
                <form onSubmit={handleOrganizerSubmit} className="space-y-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Event Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING')}
                      className="input-field"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Organizer Name</label>
                    <input
                      type="text"
                      value={organizerEntry.name}
                      onChange={(e) => setOrganizerEntry({ ...organizerEntry, name: e.target.value })}
                      className="input-field"
                      placeholder="e.g., John Doe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Email Address</label>
                    <input
                      type="email"
                      value={organizerEntry.email}
                      onChange={(e) => setOrganizerEntry({ ...organizerEntry, email: e.target.value })}
                      className="input-field"
                      placeholder="e.g., john@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Role/Position</label>
                    <select
                      value={organizerEntry.role}
                      onChange={(e) => setOrganizerEntry({ ...organizerEntry, role: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select Role</option>
                      {organizerRoles.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Event Name (Optional)</label>
                    <input
                      type="text"
                      value={organizerEntry.eventName}
                      onChange={(e) => setOrganizerEntry({ ...organizerEntry, eventName: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Web Development Competition, Coding Contest"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Leave empty to use default category event (e.g., NEXUX TANTRA 2K26 Tech Event)
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="spinner mr-2 inline-block"></div>
                        Generating Certificate...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                        </svg>
                        Generate & Email Certificate
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Bulk Organizer Upload Form */}
              {organizerSubTab === 'bulk' && (
                <form onSubmit={handleOrganizerBulkUpload} className="space-y-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Event Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING')}
                      className="input-field"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">CSV or Excel File</label>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                        id="organizer-csv-upload"
                        required
                      />
                      <label
                        htmlFor="organizer-csv-upload"
                        className="flex items-center justify-center w-full px-6 py-8 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all"
                      >
                        <div className="text-center">
                          <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          {file ? (
                            <p className="text-purple-600 font-semibold">{file.name}</p>
                          ) : (
                            <>
                              <p className="text-gray-600 font-medium">Click to upload CSV or Excel file</p>
                              <p className="text-sm text-gray-500 mt-1">or drag and drop</p>
                            </>
                          )}
                        </div>
                      </label>
                    </div>
                    <div className="mt-3 p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm font-semibold text-purple-800 mb-2">File Format:</p>
                      <p className="text-sm text-purple-700 font-mono">Name, Email, Role, EventName (optional)</p>
                      <p className="text-xs text-purple-600 mt-2">Example: John Doe, john@example.com, Event Coordinator, Web Development Competition</p>
                      <p className="text-xs text-purple-600 mt-1">EventName column is optional - leave empty for default category events</p>
                      <p className="text-xs text-purple-600 mt-1">Supported: CSV, Excel (.xlsx, .xls)</p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="spinner mr-2 inline-block"></div>
                        Processing Certificates...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        Generate All Organizer Certificates
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
