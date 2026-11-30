import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [eventName, setEventName] = useState('');
  const [certificateType, setCertificateType] = useState<'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT'>('APPRECIATION');
  const [category, setCategory] = useState<'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'>('TECHNICAL');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [lastCredential, setLastCredential] = useState<{ id: string; url: string } | null>(null);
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
    'Administration Assistant',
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
          category,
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
          category,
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
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[420px]"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(0, 153, 255, 0.14), transparent 75%)',
          }}
        />
      </div>

      <Navbar variant="admin" activeRoute="dashboard" onLogout={handleLogout} />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="badge badge-info mb-2">Issuance Studio</span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white">
              Generate Certificates
            </h1>
            <p className="text-sm text-white/55 mt-1">
              Create, dispatch, and record participant or organizer credentials.
            </p>
          </div>
          <Link href="/certificates" className="btn-secondary text-xs px-4 py-2">
            View Issued Records
          </Link>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div
            className={`mb-6 rounded-none border p-5 animate-slide-down ${
              message.includes('Error')
                ? 'bg-red-500/10 border-red-500/30 text-red-200'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {message.includes('Error') ? (
                  <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                <div>
                  <p className="text-sm font-semibold">{message}</p>
                  {lastCredential && (
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <p className="text-xs text-white/75 mb-3">
                        Credential ID:{' '}
                        <span className="font-mono font-semibold text-white">
                          {lastCredential.id}
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        <a
                          href={lastCredential.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-framer-blue px-4 py-2 text-xs"
                        >
                          Verify Certificate
                        </a>
                        <Link
                          href="/certificates"
                          className="btn-secondary px-4 py-2 text-xs"
                        >
                          View All
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => setMessage('')}
                className="text-white/45 hover:text-white transition"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Main Studio Card */}
        <div className="card-glass p-6 sm:p-10">
          {/* Primary Tab Switcher */}
          <div className="flex items-center justify-center mb-8">
            <div className="inline-flex bg-white/[0.04] border border-white/[0.08] rounded-none p-1">
              <button
                onClick={() => setActiveTab('participants')}
                className={`px-5 py-2.5 rounded-none text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                  activeTab === 'participants'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Participant Certificates
              </button>
              <button
                onClick={() => setActiveTab('organizers')}
                className={`px-5 py-2.5 rounded-none text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                  activeTab === 'organizers'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Organizer Certificates
              </button>
            </div>
          </div>

          {/* Participant Certificates */}
          {activeTab === 'participants' && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              {/* Sub-tabs */}
              <div className="flex items-center justify-center mb-8">
                <div className="inline-flex bg-black border border-white/[0.08] rounded-none p-1">
                  <button
                    onClick={() => setParticipantSubTab('single')}
                    className={`px-4 py-2 rounded-none text-xs font-medium transition-all ${
                      participantSubTab === 'single'
                        ? 'bg-[#0099FF] text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    Single Certificate
                  </button>
                  <button
                    onClick={() => setParticipantSubTab('bulk')}
                    className={`px-4 py-2 rounded-none text-xs font-medium transition-all ${
                      participantSubTab === 'bulk'
                        ? 'bg-[#0099FF] text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    Bulk Upload
                  </button>
                </div>
              </div>

              {/* Single Participant Form */}
              {participantSubTab === 'single' && (
                <div className="animate-fade-in">
                  <div className="text-center mb-7">
                    <h2 className="font-display text-xl font-bold text-white mb-1">
                      Generate Single Certificate
                    </h2>
                    <p className="text-xs text-white/55">
                      Create and email an official certificate to one recipient
                    </p>
                  </div>

                  <form onSubmit={handleSingleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-white/65 mb-1.5">
                          Certificate Type
                        </label>
                        <select
                          value={certificateType}
                          onChange={(e) =>
                            setCertificateType(
                              e.target.value as 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT'
                            )
                          }
                          className="select-field text-sm"
                          required
                        >
                          <option value="APPRECIATION">Certificate of Appreciation</option>
                          <option value="PARTICIPATION">Certificate of Participation</option>
                          <option value="ACHIEVEMENT">Certificate of Achievement</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-white/65 mb-1.5">
                          Event Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) =>
                            setCategory(
                              e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
                            )
                          }
                          className="select-field text-sm"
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
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        Event Name
                      </label>
                      <input
                        type="text"
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        className="input-field text-sm"
                        placeholder="e.g., Web Development Competition"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        value={singleEntry.name}
                        onChange={(e) => setSingleEntry({ ...singleEntry, name: e.target.value })}
                        className="input-field text-sm"
                        placeholder="e.g., John Doe"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={singleEntry.email}
                        onChange={(e) => setSingleEntry({ ...singleEntry, email: e.target.value })}
                        className="input-field text-sm"
                        placeholder="e.g., john@example.com"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        Grade / Achievement
                      </label>
                      <select
                        value={singleEntry.grade}
                        onChange={(e) => setSingleEntry({ ...singleEntry, grade: e.target.value })}
                        className="select-field text-sm"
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
                      className="btn-framer-blue w-full py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="spinner mr-2" style={{ width: '16px', height: '16px' }} />
                          Generating Certificate...
                        </>
                      ) : (
                        'Generate & Email Certificate'
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* Bulk Participant Form */}
              {participantSubTab === 'bulk' && (
                <div className="animate-fade-in">
                  <div className="text-center mb-7">
                    <h2 className="font-display text-xl font-bold text-white mb-1">
                      Bulk Certificate Generation
                    </h2>
                    <p className="text-xs text-white/55">
                      Upload a CSV or Excel file to generate and email multiple certificates
                    </p>
                  </div>

                  <form onSubmit={handleBulkUpload} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-white/65 mb-1.5">
                          Certificate Type
                        </label>
                        <select
                          value={certificateType}
                          onChange={(e) =>
                            setCertificateType(
                              e.target.value as 'APPRECIATION' | 'PARTICIPATION' | 'ACHIEVEMENT'
                            )
                          }
                          className="select-field text-sm"
                          required
                        >
                          <option value="APPRECIATION">Certificate of Appreciation</option>
                          <option value="PARTICIPATION">Certificate of Participation</option>
                          <option value="ACHIEVEMENT">Certificate of Achievement</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-white/65 mb-1.5">
                          Event Category
                        </label>
                        <select
                          value={category}
                          onChange={(e) =>
                            setCategory(
                              e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
                            )
                          }
                          className="select-field text-sm"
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
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        Event Name
                      </label>
                      <input
                        type="text"
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                        className="input-field text-sm"
                        placeholder="e.g., Web Development Competition"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-white/65 mb-1.5">
                        CSV or Excel File
                      </label>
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
                        className="flex items-center justify-center w-full px-6 py-8 border border-dashed border-white/20 rounded-none bg-white/[0.02] cursor-pointer hover:border-[#0099FF] hover:bg-[#0099FF]/[0.04] transition-all"
                      >
                        <div className="text-center">
                          <svg className="w-10 h-10 mx-auto text-white/40 mb-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          {file ? (
                            <p className="text-[#38BDF8] text-sm font-semibold">{file.name}</p>
                          ) : (
                            <>
                              <p className="text-sm text-white/75 font-medium">
                                Click to upload CSV or Excel file
                              </p>
                              <p className="text-xs text-white/40 mt-1">Supports .csv, .xlsx, .xls</p>
                            </>
                          )}
                        </div>
                      </label>

                      <div className="mt-3 p-4 rounded-none bg-[#0099FF]/[0.06] border border-[#0099FF]/20 text-xs space-y-1">
                        <p className="font-semibold text-[#38BDF8]">File Format</p>
                        <p className="font-mono text-white/80">Name, Email, Grade</p>
                        <p className="text-white/55">Example: John Doe, john@example.com, Winner</p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-framer-blue w-full py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="spinner mr-2" style={{ width: '16px', height: '16px' }} />
                          Processing Certificates...
                        </>
                      ) : (
                        'Generate All Certificates'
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
              <div className="text-center mb-6">
                <h2 className="font-display text-xl font-bold text-white mb-1">
                  Organizer Appreciation Certificate
                </h2>
                <p className="text-xs text-white/55">
                  For coordinators, volunteers, and organizing team members
                </p>
              </div>

              {/* Organizer Sub-tabs */}
              <div className="flex items-center justify-center mb-8">
                <div className="inline-flex bg-black border border-white/[0.08] rounded-none p-1">
                  <button
                    onClick={() => setOrganizerSubTab('single')}
                    className={`px-4 py-2 rounded-none text-xs font-medium transition-all ${
                      organizerSubTab === 'single'
                        ? 'bg-violet-500 text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    Single Certificate
                  </button>
                  <button
                    onClick={() => setOrganizerSubTab('bulk')}
                    className={`px-4 py-2 rounded-none text-xs font-medium transition-all ${
                      organizerSubTab === 'bulk'
                        ? 'bg-violet-500 text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    Bulk Upload
                  </button>
                </div>
              </div>

              {/* Single Organizer Form */}
              {organizerSubTab === 'single' && (
                <form onSubmit={handleOrganizerSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Event Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(
                          e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
                        )
                      }
                      className="select-field text-sm"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Organizer Name
                    </label>
                    <input
                      type="text"
                      value={organizerEntry.name}
                      onChange={(e) =>
                        setOrganizerEntry({ ...organizerEntry, name: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., John Doe"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={organizerEntry.email}
                      onChange={(e) =>
                        setOrganizerEntry({ ...organizerEntry, email: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., john@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Role / Position
                    </label>
                    <select
                      value={organizerEntry.role}
                      onChange={(e) =>
                        setOrganizerEntry({ ...organizerEntry, role: e.target.value })
                      }
                      className="select-field text-sm"
                      required
                    >
                      <option value="">Select Role</option>
                      {organizerRoles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Event Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={organizerEntry.eventName}
                      onChange={(e) =>
                        setOrganizerEntry({ ...organizerEntry, eventName: e.target.value })
                      }
                      className="input-field text-sm"
                      placeholder="e.g., Web Development Competition"
                    />
                    <p className="text-xs text-white/45 mt-1.5">
                      Leave empty to use default category event (e.g., NEXUX TANTRA 2K26 Tech Event)
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="spinner mr-2" style={{ width: '16px', height: '16px' }} />
                        Generating Certificate...
                      </>
                    ) : (
                      'Generate & Email Certificate'
                    )}
                  </button>
                </form>
              )}

              {/* Bulk Organizer Upload Form */}
              {organizerSubTab === 'bulk' && (
                <form onSubmit={handleOrganizerBulkUpload} className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      Event Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(
                          e.target.value as 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'MARKETING'
                        )
                      }
                      className="select-field text-sm"
                      required
                    >
                      <option value="TECHNICAL">Technical</option>
                      <option value="CULTURAL">Cultural</option>
                      <option value="SPORTS">Sports</option>
                      <option value="MARKETING">Marketing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-white/65 mb-1.5">
                      CSV or Excel File
                    </label>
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
                      className="flex items-center justify-center w-full px-6 py-8 border border-dashed border-white/20 rounded-none bg-white/[0.02] cursor-pointer hover:border-violet-400 hover:bg-violet-500/[0.04] transition-all"
                    >
                      <div className="text-center">
                        <svg className="w-10 h-10 mx-auto text-white/40 mb-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        {file ? (
                          <p className="text-violet-400 text-sm font-semibold">{file.name}</p>
                        ) : (
                          <>
                            <p className="text-sm text-white/75 font-medium">
                              Click to upload CSV or Excel file
                            </p>
                            <p className="text-xs text-white/40 mt-1">Supports .csv, .xlsx, .xls</p>
                          </>
                        )}
                      </div>
                    </label>

                    <div className="mt-3 p-4 rounded-none bg-violet-500/[0.07] border border-violet-500/20 text-xs space-y-1">
                      <p className="font-semibold text-violet-300">File Format</p>
                      <p className="font-mono text-white/80">Name, Email, Role, EventName (optional)</p>
                      <p className="text-white/55">
                        Example: John Doe, john@example.com, Event Coordinator, Web Development Competition
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="spinner mr-2" style={{ width: '16px', height: '16px' }} />
                        Processing Certificates...
                      </>
                    ) : (
                      'Generate All Organizer Certificates'
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
