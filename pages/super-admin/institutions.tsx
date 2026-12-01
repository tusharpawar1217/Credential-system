import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function InstitutionsList() {
  const router = useRouter();
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'super_admin') {
      router.push('/login');
      return;
    }
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/institutions/list?page=1&limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setInstitutions(data.institutions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="bg-black border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/super-admin/dashboard" className="text-blue-400 hover:text-blue-300">← Back to Dashboard</Link>
            <Link href="/super-admin/create-institution" className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg">
              New Institution
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">All Institutions</h1>

        <div className="bg-white/3 border border-white/10 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium">Institution</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Email</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Status</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Plan</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Certificates</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Quota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {institutions.map((inst) => (
                <tr key={inst._id} className="hover:bg-white/5">
                  <td className="px-6 py-4 font-medium">{inst.name}</td>
                  <td className="px-6 py-4 text-white/70">{inst.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${inst.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                      {inst.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 capitalize">{inst.subscriptionPlan}</td>
                  <td className="px-6 py-4">{inst.stats?.totalCertificates || 0}</td>
                  <td className="px-6 py-4 text-white/70">
                    {inst.certificatesIssued} / {inst.maxCertificates}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
