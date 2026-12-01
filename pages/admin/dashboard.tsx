import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import RoleGuard from '@/components/RoleGuard';

interface DashboardStats {
  totalCertificates: number;
  certificatesThisMonth: number;
  certificateQuota: number;
  quotaUsed: number;
  quotaPercentage: number;
  recentCertificates: any[];
  monthlyTrend: { month: string; count: number }[];
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/statistics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();
      
      setStats({
        totalCertificates: data.totalCertificates || 0,
        certificatesThisMonth: data.certificatesThisMonth || 0,
        certificateQuota: data.certificateQuota || 1000,
        quotaUsed: data.quotaUsed || 0,
        quotaPercentage: data.quotaPercentage || 0,
        recentCertificates: data.recentCertificates || [],
        monthlyTrend: data.monthlyTrend || []
      });
    } catch (err: any) {
      console.error('Dashboard error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getQuotaStatusColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (percentage >= 70) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    return 'text-green-400 bg-green-500/10 border-green-500/20';
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-white/70">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-white/70 mt-1">Welcome to your institution portal</p>
          </div>
          <button
            onClick={() => router.push('/certificates')}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg font-medium transition-colors"
          >
            Generate Certificate
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">
            {error}
          </div>
        )}

        {stats && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Certificates */}
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Total Certificates</p>
                    <p className="text-3xl font-bold mt-2">{stats.totalCertificates}</p>
                  </div>
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* This Month */}
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">This Month</p>
                    <p className="text-3xl font-bold mt-2">{stats.certificatesThisMonth}</p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Quota Usage */}
              <div className={`border rounded-lg p-6 ${getQuotaStatusColor(stats.quotaPercentage)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-80">Quota Used</p>
                    <p className="text-3xl font-bold mt-2">{stats.quotaPercentage}%</p>
                    <p className="text-xs opacity-70 mt-1">
                      {stats.quotaUsed} / {stats.certificateQuota}
                    </p>
                  </div>
                  <div className="p-3 bg-current/10 rounded-lg">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="mt-4 bg-current/10 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-current h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(stats.quotaPercentage, 100)}%` }}
                  />
                </div>
              </div>

              {/* Available Quota */}
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Available</p>
                    <p className="text-3xl font-bold mt-2">
                      {stats.certificateQuota - stats.quotaUsed}
                    </p>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-lg">
                    <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/3 border border-white/10 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => router.push('/certificates')}
                  className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-left"
                >
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium">Generate Certificate</div>
                    <div className="text-sm text-white/50">Create single certificate</div>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/certificates')}
                  className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-left"
                >
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-medium">Bulk Upload</div>
                    <div className="text-sm text-white/50">Upload CSV/Excel</div>
                  </div>
                </button>

                <RoleGuard allowedRoles={['institution_admin']}>
                  <button
                    onClick={() => router.push('/admin/themes')}
                    className="flex items-center gap-3 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors text-left"
                  >
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium">Manage Themes</div>
                      <div className="text-sm text-white/50">Customize designs</div>
                    </div>
                  </button>
                </RoleGuard>
              </div>
            </div>

            {/* Recent Certificates */}
            {stats.recentCertificates.length > 0 && (
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">Recent Certificates</h2>
                  <button
                    onClick={() => router.push('/certificates')}
                    className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-3">
                  {stats.recentCertificates.slice(0, 5).map((cert: any) => (
                    <div
                      key={cert._id}
                      className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/5 hover:border-white/10 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                          <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div>
                          <div className="font-medium">{cert.name}</div>
                          <div className="text-sm text-white/50">
                            {cert.eventName} • {cert.grade}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-white/70">{cert.credentialId}</div>
                        <div className="text-xs text-white/50">
                          {new Date(cert.issueDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
