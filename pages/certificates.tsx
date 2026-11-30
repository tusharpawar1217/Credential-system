import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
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
          newEmail: newEmail,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setActionMessage('Email resent successfully!');
      setShowResendModal(false);
      setNewEmail('');
      fetchCertificates();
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
          certificateId: selectedCertificate._id,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setActionMessage('Certificate deleted successfully!');
      setShowDeleteModal(false);
      fetchCertificates();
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
          searchValue: duplicateSearchValue,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setDuplicateResults(data);
      setActionMessage(
        `Found ${data.total} matching certificates with ${data.duplicateGroups.length} duplicate groups`
      );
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
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const zipName =
        bulkDownloadType === 'event'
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

      setActionMessage(`Downloaded ${done} certificates as ${zipName}`);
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

  const filteredCertificates = certificates.filter((cert) => {
    const matchesSearch =
      cert.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.credentialId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesEvent = !filterEvent || cert.eventName === filterEvent;

    return matchesSearch && matchesEvent;
  });

  const uniqueEvents = Array.from(new Set(certificates.map((c) => c.eventName)));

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
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-x-hidden">
      <Navbar variant="admin" activeRoute="certificates" onLogout={handleLogout} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Top Controls Card */}
        <div className="card-glass p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-5">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name, email, or credential ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field text-sm"
              />
            </div>
            <div className="w-full md:w-64">
              <select
                value={filterEvent}
                onChange={(e) => setFilterEvent(e.target.value)}
                className="select-field text-sm"
              >
                <option value="">All Events</option>
                {uniqueEvents.map((event) => (
                  <option key={event} value={event}>
                    {event}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-white/55">
              Showing <span className="text-white font-semibold">{filteredCertificates.length}</span> of{' '}
              <span className="text-white font-semibold">{certificates.length}</span> certificates
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setShowDuplicateModal(true)}
                className="px-4 py-2 rounded-none bg-violet-500/15 text-violet-300 border border-violet-500/30 hover:bg-violet-500/25 text-xs font-medium flex items-center gap-1.5 transition"
              >
                Find Duplicates
              </button>
              <button
                onClick={() => setShowBulkDownloadModal(true)}
                className="px-4 py-2 rounded-none bg-[#0099FF]/15 text-[#38BDF8] border border-[#0099FF]/30 hover:bg-[#0099FF]/25 text-xs font-medium flex items-center gap-1.5 transition"
              >
                Bulk Download
              </button>
              <div className="flex bg-white/[0.04] border border-white/[0.08] rounded-none p-1">
                <button
                  onClick={() => setViewMode('grouped')}
                  className={`px-3.5 py-1 rounded-none text-xs font-medium transition ${
                    viewMode === 'grouped' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Grouped
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3.5 py-1 rounded-none text-xs font-medium transition ${
                    viewMode === 'table' ? 'bg-white text-black' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Table
                </button>
              </div>
              <button
                onClick={fetchCertificates}
                className="px-3.5 py-2 rounded-none bg-white/[0.05] border border-white/[0.1] text-white/75 hover:text-white text-xs font-medium flex items-center gap-1.5 transition"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="spinner mx-auto" />
            <p className="mt-4 text-sm text-white/55">Loading certificates...</p>
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="bento-card p-12 text-center">
            <h3 className="font-display text-lg font-semibold text-white mb-1">
              No certificates found
            </h3>
            <p className="text-sm text-white/50">Try adjusting your search or filters</p>
          </div>
        ) : viewMode === 'grouped' ? (
          <div className="space-y-6">
            {Object.entries(groupedByEvent).map(([eventName, grades]) => (
              <div key={eventName} className="bento-card overflow-hidden">
                <div className="px-6 py-4 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">{eventName}</h2>
                    <p className="text-xs text-white/50">
                      {Object.values(grades).flat().length} certificate(s)
                    </p>
                  </div>
                  <span className="badge badge-info">Event Group</span>
                </div>

                <div className="p-6 space-y-6">
                  {Object.entries(grades).map(([grade, certs]) => (
                    <div key={grade}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="badge badge-success">{grade}</span>
                        <span className="text-xs text-white/45">
                          ({certs.length} recipient{certs.length > 1 ? 's' : ''})
                        </span>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        {certs.map((cert) => (
                          <div
                            key={cert._id}
                            className="rounded-none bg-[#111111] border border-white/[0.08] hover:border-white/[0.18] p-4 transition"
                          >
                            <div className="mb-2">
                              <h3 className="font-semibold text-white text-sm">{cert.name}</h3>
                              <p className="text-xs text-white/50">{cert.email}</p>
                            </div>

                            <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-1">
                              <p className="text-xs font-mono font-semibold text-[#38BDF8]">
                                {cert.credentialId}
                              </p>
                              <p className="text-[11px] text-white/40">
                                Issued: {cert.issueDate} · Created: {formatDate(cert.createdAt)}
                              </p>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <a
                                href={`/verify/${cert.credentialId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-center bg-[#0099FF]/15 text-[#38BDF8] border border-[#0099FF]/30 hover:bg-[#0099FF]/25 px-3 py-1.5 rounded-none text-xs font-medium transition"
                              >
                                Verify
                              </a>
                              <a
                                href={cert.certificateUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-center bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 px-3 py-1.5 rounded-none text-xs font-medium transition"
                              >
                                Download
                              </a>
                              <button
                                onClick={() => openResendModal(cert)}
                                className="text-center bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 px-3 py-1.5 rounded-none text-xs font-medium transition"
                              >
                                Resend
                              </button>
                              <button
                                onClick={() => openDeleteModal(cert)}
                                className="text-center bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 px-3 py-1.5 rounded-none text-xs font-medium transition"
                              >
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
          <div className="bento-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/[0.08]">
                <thead className="bg-white/[0.03]">
                  <tr>
                    {['Credential ID', 'Recipient', 'Event', 'Grade', 'Issue Date', 'Created', 'Actions'].map(
                      (col) => (
                        <th
                          key={col}
                          className="px-5 py-3.5 text-left text-[11px] font-semibold text-white/50 uppercase tracking-wider"
                        >
                          {col}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredCertificates.map((cert) => (
                    <tr key={cert._id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap font-mono text-xs font-semibold text-[#38BDF8]">
                        {cert.credentialId}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-sm font-medium text-white">{cert.name}</div>
                        <div className="text-xs text-white/50">{cert.email}</div>
                      </td>
                      <td className="px-5 py-4 text-sm text-white/80">{cert.eventName}</td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="badge badge-success">{cert.grade}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-white/55">
                        {cert.issueDate}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-white/55">
                        {formatDate(cert.createdAt)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs font-medium space-x-3">
                        <a
                          href={`/verify/${cert.credentialId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#38BDF8] hover:underline"
                        >
                          Verify
                        </a>
                        <a
                          href={cert.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-400 hover:underline"
                        >
                          Download
                        </a>
                        <button
                          onClick={() => openResendModal(cert)}
                          className="text-amber-400 hover:underline"
                        >
                          Resend
                        </button>
                        <button
                          onClick={() => openDeleteModal(cert)}
                          className="text-red-400 hover:underline"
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
      </main>

      {/* Action Message Toast */}
      {actionMessage && (
        <div
          className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-none border shadow-2xl animate-slide-down text-xs font-medium ${
            actionMessage.includes('Error')
              ? 'bg-red-950/90 border-red-500/40 text-red-200'
              : 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span>{actionMessage}</span>
            <button onClick={() => setActionMessage('')} className="text-white/60 hover:text-white">
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Resend Email Modal */}
      {showResendModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0B0B0D] border border-white/[0.12] rounded-none shadow-2xl max-w-md w-full animate-slide-up overflow-hidden">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Resend Certificate</h3>
              <button
                onClick={() => setShowResendModal(false)}
                className="text-white/50 hover:text-white transition"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 rounded-none bg-white/[0.03] border border-white/[0.08] text-xs space-y-1 text-white/75">
                <p><span className="text-white/45">Recipient:</span> {selectedCertificate?.name}</p>
                <p><span className="text-white/45">Event:</span> {selectedCertificate?.eventName}</p>
                <p><span className="text-white/45">Current Email:</span> {selectedCertificate?.email}</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-white/65 mb-1.5">
                  New Email Address
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="input-field text-sm"
                  placeholder="Enter new email address"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowResendModal(false)}
                  className="btn-secondary flex-1 py-2.5 text-xs"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleResendEmail}
                  disabled={actionLoading || !newEmail}
                  className="btn-framer-blue flex-1 py-2.5 text-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Sending...' : 'Resend Email'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0B0B0D] border border-white/[0.12] rounded-none shadow-2xl max-w-md w-full animate-slide-up overflow-hidden">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Delete Certificate</h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="text-white/50 hover:text-white transition"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="p-4 rounded-none bg-red-500/10 border border-red-500/25 text-xs text-red-200 space-y-1">
                <p className="font-semibold text-red-300 mb-2">This action cannot be undone.</p>
                <p>Recipient: {selectedCertificate?.name}</p>
                <p>Email: {selectedCertificate?.email}</p>
                <p>Event: {selectedCertificate?.eventName}</p>
                <p className="font-mono">ID: {selectedCertificate?.credentialId}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="btn-secondary flex-1 py-2.5 text-xs"
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCertificate}
                  disabled={actionLoading}
                  className="btn-danger flex-1 py-2.5 text-xs disabled:opacity-50"
                >
                  {actionLoading ? 'Deleting...' : 'Delete Certificate'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Detection Modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#0B0B0D] border border-white/[0.12] rounded-none shadow-2xl max-w-3xl w-full my-8 animate-slide-up overflow-hidden">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Find Duplicate Certificates</h3>
              <button
                onClick={() => {
                  setShowDuplicateModal(false);
                  setDuplicateResults(null);
                  setDuplicateSearchValue('');
                }}
                className="text-white/50 hover:text-white transition"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/65 mb-1.5">Search Field</label>
                  <select
                    value={duplicateSearchField}
                    onChange={(e) => setDuplicateSearchField(e.target.value)}
                    className="select-field text-sm"
                  >
                    <option value="name">Name</option>
                    <option value="email">Email</option>
                    <option value="eventName">Event Name</option>
                    <option value="grade">Grade/Role</option>
                    <option value="credentialId">Credential ID</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/65 mb-1.5">Search Value</label>
                  <input
                    type="text"
                    value={duplicateSearchValue}
                    onChange={(e) => setDuplicateSearchValue(e.target.value)}
                    className="input-field text-sm"
                    placeholder="Enter search value..."
                  />
                </div>
              </div>

              <button
                onClick={handleSearchDuplicates}
                disabled={actionLoading}
                className="btn-framer-blue w-full py-3 text-xs"
              >
                {actionLoading ? 'Searching...' : 'Search for Duplicates'}
              </button>

              {duplicateResults && (
                <div className="mt-4 space-y-4">
                  <div className="p-4 rounded-none bg-violet-500/10 border border-violet-500/25 text-xs">
                    <p className="text-violet-200 font-semibold">
                      Found {duplicateResults.total} matching certificates ({duplicateResults.duplicateGroups.length} duplicate groups)
                    </p>
                  </div>

                  {duplicateResults.duplicateGroups.length > 0 && (
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                      {duplicateResults.duplicateGroups.map((group: any[], idx: number) => (
                        <div key={idx} className="border border-red-500/30 rounded-none p-4 bg-red-500/5 space-y-2">
                          <p className="text-xs font-semibold text-red-300">
                            Duplicate Group {idx + 1} ({group.length} certificates)
                          </p>
                          {group.map((cert: any) => (
                            <div key={cert._id} className="bg-black/60 p-3 rounded-none border border-white/[0.07] text-xs space-y-0.5 text-white/75">
                              <p className="font-mono text-[#38BDF8]">{cert.credentialId}</p>
                              <p>{cert.name} · {cert.email}</p>
                              <p className="text-white/45">{cert.eventName} · {cert.grade} · {cert.issueDate}</p>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}

                  {duplicateResults.allResults.length > 0 && (
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-white/50">
                        All Matching Results
                      </h4>
                      {duplicateResults.allResults.map((cert: any) => (
                        <div key={cert._id} className="bg-white/[0.03] p-3 rounded-none border border-white/[0.07] text-xs text-white/75">
                          <span className="font-mono text-[#38BDF8]">{cert.credentialId}</span> · {cert.name} ({cert.email}) · {cert.eventName}
                        </div>
                      ))}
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#0B0B0D] border border-white/[0.12] rounded-none shadow-2xl max-w-lg w-full my-8 animate-slide-up overflow-hidden">
            <div className="p-6 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">Bulk Download Certificates</h3>
              <button
                onClick={() => {
                  setShowBulkDownloadModal(false);
                  setBulkDownloadLinks([]);
                }}
                className="text-white/50 hover:text-white transition"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-white/65 mb-2">Download Type</label>
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="event"
                      checked={bulkDownloadType === 'event'}
                      onChange={(e) => setBulkDownloadType(e.target.value as 'event')}
                    />
                    <span>By Event</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="all"
                      checked={bulkDownloadType === 'all'}
                      onChange={(e) => setBulkDownloadType(e.target.value as 'all')}
                    />
                    <span>All Certificates</span>
                  </label>
                </div>
              </div>

              {bulkDownloadType === 'event' && (
                <div>
                  <label className="block text-xs font-medium text-white/65 mb-1.5">Select Event</label>
                  <select
                    value={bulkDownloadEvent}
                    onChange={(e) => setBulkDownloadEvent(e.target.value)}
                    className="select-field text-sm"
                  >
                    <option value="">Choose an event...</option>
                    {uniqueEvents.map((event) => (
                      <option key={event} value={event}>
                        {event}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                onClick={handleBulkDownload}
                disabled={actionLoading}
                className="btn-framer-blue w-full py-3 text-xs disabled:opacity-50"
              >
                {actionLoading ? 'Working...' : 'Download as ZIP'}
              </button>
              <p className="text-xs text-white/45 text-center">
                Certificates are bundled into a ZIP with event-wise folders.
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
