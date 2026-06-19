import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Footer from '../components/Footer';

interface Certificate {
  _id: string;
  name: string;
  email: string;
  grade: string;
  eventName: string;
  credentialId: string;
  certificateUrl: string;
  issueDate: string;
  createdAt: string;
}

export default function CertificatesList() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEvent, setFilterEvent] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grouped'>('grouped');
  const [showResendModal, setShowResendModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showBulkDownloadModal, setShowBulkDownloadModal] = useState(false);
  const [duplicateSearchField, setDuplicateSearchField] = useState('name');
  const [duplicateSearchValue, setDuplicateSearchValue] = useState('');
  const [duplicateResults, setDuplicateResults] = useState<any>(null);
  const [bulkDownloadType, setBulkDownloadType] = useState<'all' | 'event'>('event');
  const [bulkDownloadEvent, setBulkDownloadEvent] = useState('');
  const [bulkDownloadLinks, setBulkDownloadLinks] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchCertificates();
    
    // Check for event query parameter
    const eventParam = router.query.event as string;
    if (eventParam) {
      setFilterEvent(eventParam);
    }
  }, [router.query]);

  const handleResendEmail = async () => {
    if (!selectedCertificate || !newEmail) return;

    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await fetch('/api/certificates/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificateId: selectedCertificate._id,
          newEmail: newEmail
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setActionMessage('Email resent successfully!');
      setShowResendModal(false);
      setNewEmail('');
      fetchCertificates(); // Refresh list
    } catch (error: any) {
      setActionMessage(`Error: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCertificate = async () => {
    if (!selectedCertificate) return;

    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await fetch('/api/certificates/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          certificateId: selectedCertificate._id
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setActionMessage('Certificate deleted successfully!');
      setShowDeleteModal(false);
      fetchCertificates(); // Refresh list
    } catch (error: any) {
      setActionMessage(`Error: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const openResendModal = (cert: Certificate) => {
    setSelectedCertificate(cert);
    setNewEmail(cert.email);
    setShowResendModal(true);
    setActionMessage('');
  };

  const openDeleteModal = (cert: Certificate) => {
    setSelectedCertificate(cert);
    setShowDeleteModal(true);
    setActionMessage('');
  };

  const handleSearchDuplicates = async () => {
    if (!duplicateSearchValue.trim()) {
      setActionMessage('Please enter a search value');
      return;
    }

    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await fetch('/api/certificates/duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchField: duplicateSearchField,
          searchValue: duplicateSearchValue
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setDuplicateResults(data);
      setActionMessage(`Found ${data.total} matching certificates with ${data.duplicateGroups.length} duplicate groups`);
    } catch (error: any) {
      setActionMessage(`Error: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkDownload = async () => {
    if (bulkDownloadType === 'event' && !bulkDownloadEvent) {
      setActionMessage('Please select an event');
      return;
    }

    setActionLoading(true);
    setActionMessage('Fetching certificate list...');
    setBulkDownloadLinks([]);

    try {
      // Step 1: get list of URLs from server (fast, no timeout risk)
      const res = await fetch('/api/certificates/bulk-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          downloadType: bulkDownloadType,
          eventName: bulkDownloadEvent,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to fetch list');
        }
        throw new Error(`Server error (${res.status})`);
      }

      const { items, total } = await res.json();
      if (!items || items.length === 0) throw new Error('No certificates found');

      setActionMessage(`Building ZIP for ${total} certificates in browser...`);

      // Step 2: dynamically import JSZip (client-side only)
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      let done = 0;
      const BATCH = 8;

      for (let i = 0; i < items.length; i += BATCH) {
        const batch = items.slice(i, i + BATCH);
        await Promise.allSettled(
          batch.map(async (item: any) => {
            try {
              const r = await fetch(item.url);
              if (!r.ok) return;
              const buf = await r.arrayBuffer();
              zip.folder(item.folder)!.file(item.fileName, buf);
              done++;
              setActionMessage(`Downloading ${done} / ${total}...`);
            } catch {
              // skip failed files
            }
          })
        );
      }

      if (done === 0) throw new Error('Could not download any certificate files');

      setActionMessage('Compressing ZIP...');
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });

      const zipName = bulkDownloadType === 'event'
        ? `${bulkDownloadEvent.replace(/\s+/g, '_')}_certificates.zip`
        : 'all_certificates.zip';

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = zipName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setActionMessage(`✅ Downloaded ${done} certificates as ${zipName}`);
      setTimeout(() => setActionMessage(''), 6000);
    } catch (error: any) {
      setActionMessage(`Error: ${error.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const fetchCertificates = async () => {
    try {
      const res = await fetch('/api/certificates/list');
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setCertificates(data.certificates);
    } catch (error: any) {
      console.error('Error fetching certificates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  const filteredCertificates = certificates.filter(cert => {
    const matchesSearch = 
      cert.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.credentialId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesEvent = !filterEvent || cert.eventName === filterEvent;
    
    return matchesSearch && matchesEvent;
  });

  const uniqueEvents = Array.from(new Set(certificates.map(c => c.eventName)));

  // Group certificates by event and grade
  const groupedByEvent = filteredCertificates.reduce((acc, cert) => {
    if (!acc[cert.eventName]) {
      acc[cert.eventName] = {};
    }
    if (!acc[cert.eventName][cert.grade]) {
      acc[cert.eventName][cert.grade] = [];
    }
    acc[cert.eventName][cert.grade].push(cert);
    return acc;
  }, {} as Record<string, Record<string, Certificate[]>>);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <h1 className="text-xl font-bold">DOT Certificate Management</h1>
            <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
              Dashboard
            </Link>
            <Link href="/certificates" className="text-blue-600 hover:text-blue-800 font-semibold">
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
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name, email, or credential ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-full md:w-64">
              <select
                value={filterEvent}
                onChange={(e) => setFilterEvent(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Events</option>
                {uniqueEvents.map(event => (
                  <option key={event} value={event}>{event}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <p className="text-gray-600">
              Showing {filteredCertificates.length} of {certificates.length} certificates
            </p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowDuplicateModal(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Find Duplicates
              </button>
              <button
                onClick={() => setShowBulkDownloadModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Bulk Download
              </button>
              <div className="flex bg-gray-200 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grouped')}
                  className={`px-4 py-1 rounded ${viewMode === 'grouped' ? 'bg-white shadow' : ''}`}
                >
                  Grouped
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-1 rounded ${viewMode === 'table' ? 'bg-white shadow' : ''}`}
                >
                  Table
                </button>
              </div>
              <button
                onClick={fetchCertificates}
                className="text-blue-600 hover:text-blue-800 flex items-center"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading certificates...</p>
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No certificates found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : viewMode === 'grouped' ? (
          <div className="space-y-6">
            {Object.entries(groupedByEvent).map(([eventName, grades]) => (
              <div key={eventName} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-4">
                  <h2 className="text-xl font-bold text-white">{eventName}</h2>
                  <p className="text-green-100 text-sm">
                    {Object.values(grades).flat().length} certificate(s)
                  </p>
                </div>
                
                <div className="p-6 space-y-6">
                  {Object.entries(grades).map(([grade, certs]) => (
                    <div key={grade}>
                      <div className="flex items-center mb-3">
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                          {grade}
                        </span>
                        <span className="ml-2 text-gray-500 text-sm">
                          ({certs.length} recipient{certs.length > 1 ? 's' : ''})
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        {certs.map((cert) => (
                          <div key={cert._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                                <p className="text-sm text-gray-500">{cert.email}</p>
                              </div>
                            </div>
                            
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              <p className="text-xs text-gray-500 mb-2">
                                <span className="font-mono font-semibold text-blue-600">{cert.credentialId}</span>
                              </p>
                              <p className="text-xs text-gray-400">
                                Issued: {cert.issueDate} • Created: {formatDate(cert.createdAt)}
                              </p>
                            </div>
                            
                            <div className="mt-3 flex gap-2">
                              <a
                                href={`/verify/${cert.credentialId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700"
                              >
                                Verify
                              </a>
                              <a
                                href={cert.certificateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700"
                              >
                                Download
                              </a>
                            </div>
                            
                            <div className="mt-2 flex gap-2">
                              <button
                                onClick={() => openResendModal(cert)}
                                className="flex-1 text-center bg-orange-600 text-white px-3 py-2 rounded text-sm hover:bg-orange-700 flex items-center justify-center"
                              >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                Resend
                              </button>
                              <button
                                onClick={() => openDeleteModal(cert)}
                                className="flex-1 text-center bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 flex items-center justify-center"
                              >
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credential ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Recipient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Issue Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCertificates.map((cert) => (
                    <tr key={cert._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono font-semibold text-blue-600">
                          {cert.credentialId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{cert.name}</div>
                        <div className="text-sm text-gray-500">{cert.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-900">{cert.eventName}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {cert.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {cert.issueDate}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(cert.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <a
                          href={`/verify/${cert.credentialId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Verify
                        </a>
                        <span className="text-gray-300">|</span>
                        <a
                          href={cert.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-900"
                        >
                          Download
                        </a>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => openResendModal(cert)}
                          className="text-orange-600 hover:text-orange-900"
                        >
                          Resend
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => openDeleteModal(cert)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Action Message */}
      {actionMessage && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg animate-slide-down ${
          actionMessage.includes('Error') ? 'bg-red-50 border-l-4 border-red-500 text-red-700' : 'bg-green-50 border-l-4 border-green-500 text-green-700'
        }`}>
          <div className="flex items-center justify-between">
            <span>{actionMessage}</span>
            <button onClick={() => setActionMessage('')} className="ml-4 text-xl font-bold">&times;</button>
          </div>
        </div>
      )}

      {/* Resend Email Modal */}
      {showResendModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slide-up">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Resend Certificate
                </h3>
                <button
                  onClick={() => setShowResendModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Recipient:</span> {selectedCertificate?.name}
                </p>
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Event:</span> {selectedCertificate?.eventName}
                </p>
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Current Email:</span> {selectedCertificate?.email}
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">New Email Address</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="input-field"
                  placeholder="Enter new email address"
                  required
                />
                <p className="text-xs text-gray-500 mt-2">
                  The certificate will be resent to this email address and updated in the database.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowResendModal(false)}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleResendEmail}
                  disabled={actionLoading || !newEmail}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <>
                      <div className="spinner mr-2 inline-block"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      Resend Email
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slide-up">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Delete Certificate
                </h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6 p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                <p className="text-red-800 font-semibold mb-2">⚠️ Warning: This action cannot be undone!</p>
                <p className="text-sm text-red-700 mb-3">
                  You are about to permanently delete this certificate:
                </p>
                <div className="text-sm text-red-800 space-y-1">
                  <p><span className="font-semibold">Recipient:</span> {selectedCertificate?.name}</p>
                  <p><span className="font-semibold">Email:</span> {selectedCertificate?.email}</p>
                  <p><span className="font-semibold">Event:</span> {selectedCertificate?.eventName}</p>
                  <p><span className="font-semibold">Credential ID:</span> {selectedCertificate?.credentialId}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCertificate}
                  disabled={actionLoading}
                  className="flex-1 btn-danger disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? (
                    <>
                      <div className="spinner mr-2 inline-block"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete Certificate
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Detection Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8 animate-slide-up">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Find Duplicate Certificates
                </h3>
                <button
                  onClick={() => {
                    setShowDuplicateModal(false);
                    setDuplicateResults(null);
                    setDuplicateSearchValue('');
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Search Field</label>
                <select
                  value={duplicateSearchField}
                  onChange={(e) => setDuplicateSearchField(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="eventName">Event Name</option>
                  <option value="grade">Grade/Role</option>
                  <option value="credentialId">Credential ID</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Search Value</label>
                <input
                  type="text"
                  value={duplicateSearchValue}
                  onChange={(e) => setDuplicateSearchValue(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter search value..."
                />
              </div>

              <button
                onClick={handleSearchDuplicates}
                disabled={actionLoading}
                className="w-full px-4 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition disabled:opacity-50"
              >
                {actionLoading ? 'Searching...' : 'Search for Duplicates'}
              </button>

              {duplicateResults && (
                <div className="mt-6">
                  <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                    <p className="text-purple-800 font-semibold">
                      Found {duplicateResults.total} matching certificates
                    </p>
                    <p className="text-purple-700 text-sm">
                      {duplicateResults.duplicateGroups.length} duplicate groups detected
                    </p>
                  </div>

                  {duplicateResults.duplicateGroups.length > 0 && (
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      <h4 className="font-bold text-red-600">⚠️ Duplicate Groups:</h4>
                      {duplicateResults.duplicateGroups.map((group: any[], idx: number) => (
                        <div key={idx} className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
                          <p className="font-semibold text-red-800 mb-2">
                            Duplicate Group {idx + 1} ({group.length} certificates)
                          </p>
                          <div className="space-y-2">
                            {group.map((cert: any) => (
                              <div key={cert._id} className="bg-white p-3 rounded border border-red-200">
                                <p className="text-sm"><span className="font-semibold">ID:</span> {cert.credentialId}</p>
                                <p className="text-sm"><span className="font-semibold">Name:</span> {cert.name}</p>
                                <p className="text-sm"><span className="font-semibold">Email:</span> {cert.email}</p>
                                <p className="text-sm"><span className="font-semibold">Event:</span> {cert.eventName}</p>
                                <p className="text-sm"><span className="font-semibold">Grade:</span> {cert.grade}</p>
                                <p className="text-sm"><span className="font-semibold">Date:</span> {cert.issueDate}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {duplicateResults.allResults.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-bold text-gray-700 mb-2">All Matching Results:</h4>
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {duplicateResults.allResults.map((cert: any) => (
                          <div key={cert._id} className="bg-gray-50 p-3 rounded border border-gray-200 text-sm">
                            <p><span className="font-semibold">ID:</span> {cert.credentialId}</p>
                            <p><span className="font-semibold">Name:</span> {cert.name}</p>
                            <p><span className="font-semibold">Email:</span> {cert.email}</p>
                            <p><span className="font-semibold">Event:</span> {cert.eventName} | <span className="font-semibold">Grade:</span> {cert.grade}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Download Modal */}
      {showBulkDownloadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-8 animate-slide-up">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Bulk Download Certificates
                </h3>
                <button
                  onClick={() => {
                    setShowBulkDownloadModal(false);
                    setBulkDownloadLinks([]);
                  }}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Download Type</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="event"
                      checked={bulkDownloadType === 'event'}
                      onChange={(e) => setBulkDownloadType(e.target.value as 'event')}
                      className="mr-2"
                    />
                    <span>By Event</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="all"
                      checked={bulkDownloadType === 'all'}
                      onChange={(e) => setBulkDownloadType(e.target.value as 'all')}
                      className="mr-2"
                    />
                    <span>All Certificates</span>
                  </label>
                </div>
              </div>

              {bulkDownloadType === 'event' && (
                <div className="mb-6">
                  <label className="block text-gray-700 font-semibold mb-2">Select Event</label>
                  <select
                    value={bulkDownloadEvent}
                    onChange={(e) => setBulkDownloadEvent(e.target.value)}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Choose an event...</option>
                    {uniqueEvents.map(event => (
                      <option key={event} value={event}>{event}</option>
                    ))}
                  </select>
                </div>
              )}

              <button
                onClick={handleBulkDownload}
                disabled={actionLoading}
                className="w-full px-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <div className="spinner inline-block"></div>
                    Working...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download as ZIP
                  </>
                )}
              </button>
              <p className="text-xs text-gray-500 mt-3 text-center">
                Certificates are bundled into a ZIP with event-wise folders and downloaded as a single file.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
