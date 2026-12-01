import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface SuperAdminStats {
  totalInstitutions: number;
  activeInstitutions: number;
  totalCertificates: number;
  totalUsers: number;
  recentInstitutions: any[];
  platformStats: any;
}

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<SuperAdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    if (role !== 'super_admin') {
      router.push('/login');
      return;
    }
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const [instRes, statsRes] = await Promise.all([
        fetch('/api/institutions/list?page=1&limit=100', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/statistics', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const instData = await instRes.json();
      const statsData = await statsRes.json();

      setStats({
        totalInstitutions: instData.total || 0,
        activeInstitutions: instData.institutions?.filter((i: any) => i.status === 'active').length || 0,
        totalCertificates: statsData.totalCertificates || 0,
        totalUsers: instData.institutions?.reduce((sum: number, i: any) => sum + (i.stats?.totalUsers || 0), 0) || 0,
        recentInstitutions: instData.institutions?.slice(0, 5) || [],
        platformStats: statsData
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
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
      {/* Top Bar */}
      <nav className="bg-black border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-blue-500">Super Admin</h1>
              <span className="text-white/50">Platform Dashboard</span>
            </div>
            <button onClick={handleLogout} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10">
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Platform Overview</h1>
          <p className="text-white/70 mt-1">Manage all institutions and monitor platform health</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/3 border border-white/10 rounded-lg p-6">
            <p className="text-white/70 text-sm">Total Institutions</p>
            <p className="text-3xl font-bold mt-2">{stats?.totalInstitutions}</p>
          </div>
          <div className="bg-white/3 border border-white/10 rounded-lg p-6">
            <p className="text-white/70 text-sm">Active Institutions</p>
            <p className="text-3xl font-bold mt-2 text-green-400">{stats?.activeInstitutions}</p>
          </div>
          <div className="bg-white/3 border border-white/10 rounded-lg p-6">
            <p className="text-white/70 text-sm">Total Certificates</p>
            <p className="text-3xl font-bold mt-2">{stats?.totalCertificates}</p>
          </div>
          <div className="bg-white/3 border border-white/10 rounded-lg p-6">
            <p className="text-white/70 text-sm">Total Users</p>
            <p className="text-3xl font-bold mt-2">{stats?.totalUsers}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link href="/super-admin/institutions" className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <div className="font-medium">Manage Institutions</div>
              <div className="text-sm text-white/50">View all institutions</div>
            </div>
          </Link>

          <Link href="/super-admin/create-institution" className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <div className="font-medium">New Institution</div>
              <div className="text-sm text-white/50">Add new institution</div>
            </div>
          </Link>

          <Link href="/statistics" className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <div className="font-medium">Platform Stats</div>
              <div className="text-sm text-white/50">Detailed analytics</div>
            </div>
          </Link>
        </div>

        {/* Recent Institutions */}
        <div className="bg-white/3 border border-white/10 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Recent Institutions</h2>
          <div className="space-y-3">
            {stats?.recentInstitutions.map((inst: any) => (
              <div key={inst._id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                <div>
                  <div className="font-medium">{inst.name}</div>
                  <div className="text-sm text-white/50">{inst.email}</div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs ${inst.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'}`}>
                    {inst.status}
                  </span>
                  <div className="text-sm text-white/50 mt-1">
                    {inst.stats?.totalCertificates || 0} certificates
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
