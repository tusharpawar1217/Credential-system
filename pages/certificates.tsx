import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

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
  const router = useRouter();

  useEffect(() => {
    fetchCertificates();
    
    // Check for event query parameter
    const eventParam = router.query.event as string;
    if (eventParam) {
      setFilterEvent(eventParam);
    }
  }, [router.query]);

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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
