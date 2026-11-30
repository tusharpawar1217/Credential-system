import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

interface Statistics {
  totalCertificates: number;
  allEvents: string[];
  eventStats: { eventName: string; count: number }[];
  gradeStats: { grade: string; count: number }[];
  totalOrganizerCertificates: number;
  organizerRoleStats: { role: string; count: number }[];
  organizerCategoryStats: { category: string; count: number }[];
}

type ChartType = 'bar' | 'pie' | 'histogram';

export default function Statistics() {
  const router = useRouter();
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [activeTab, setActiveTab] = useState<'participants' | 'organizers'>('participants');
  const [tooltip, setTooltip] = useState<{
    show: boolean;
    x: number;
    y: number;
    content: string;
    eventName: string;
    count: number;
    percentage: number;
  }>({
    show: false,
    x: 0,
    y: 0,
    content: '',
    eventName: '',
    count: 0,
    percentage: 0,
  });

  const fetchStatistics = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedEvent !== 'all') params.append('eventName', selectedEvent);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('type', activeTab);

    fetch(`/api/statistics?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load statistics:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStatistics();
  }, [activeTab]);

  const handleApplyFilters = () => {
    fetchStatistics();
  };

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  const maxCount = stats?.eventStats.reduce((max, item) => Math.max(max, item.count), 0) || 1;
  const totalCount = stats?.eventStats.reduce((sum, item) => sum + item.count, 0) || 1;

  const showTooltip = (e: React.MouseEvent, eventName: string, count: number) => {
    const percentage = (count / totalCount) * 100;
    setTooltip({
      show: true,
      x: e.clientX,
      y: e.clientY - 10,
      content: `${count} ${activeTab === 'participants' ? 'participants' : 'organizers'}`,
      eventName,
      count,
      percentage,
    });
  };

  const hideTooltip = () => {
    setTooltip((prev) => ({ ...prev, show: false }));
  };

  const renderPieChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;

    const total = stats.eventStats.reduce((sum, item) => sum + item.count, 0);
    let currentAngle = 0;
    const colors = [
      '#0099FF', '#10B981', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899',
      '#EF4444', '#6366F1', '#84CC16', '#38BDF8', '#F97316', '#A855F7',
    ];

    return (
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          <div className="relative w-72 h-72 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
              {stats.eventStats.map((event, index) => {
                const percentage = (event.count / total) * 100;
                const angle = (percentage / 100) * 360;
                const startAngle = currentAngle;
                currentAngle += angle;

                const x1 = 50 + 45 * Math.cos((startAngle * Math.PI) / 180);
                const y1 = 50 + 45 * Math.sin((startAngle * Math.PI) / 180);
                const x2 = 50 + 45 * Math.cos((currentAngle * Math.PI) / 180);
                const y2 = 50 + 45 * Math.sin((currentAngle * Math.PI) / 180);
                const largeArc = angle > 180 ? 1 : 0;

                return (
                  <path
                    key={index}
                    d={`M 50 50 L ${x1} ${y1} A 45 45 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={colors[index % colors.length]}
                    className="hover:opacity-85 transition-all duration-200 cursor-pointer"
                    onClick={() =>
                      router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)
                    }
                    onMouseEnter={(e) => showTooltip(e, event.eventName, event.count)}
                    onMouseLeave={hideTooltip}
                    onMouseMove={(e) => showTooltip(e, event.eventName, event.count)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center bg-[#0A0A0A] border border-white/10 rounded-full w-24 h-24 flex items-center justify-center shadow-xl">
                <div>
                  <div className="text-2xl font-bold text-white">{total}</div>
                  <div className="text-[11px] text-white/50">Total</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto">
              {stats.eventStats.map((event, index) => (
                <button
                  key={index}
                  onClick={() =>
                    router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)
                  }
                  onMouseEnter={(e) => showTooltip(e, event.eventName, event.count)}
                  onMouseLeave={hideTooltip}
                  className="flex items-center gap-3 w-full hover:bg-white/[0.04] p-3 rounded-none transition text-left border border-white/[0.06]"
                >
                  <div
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm text-white truncate">
                      {event.eventName}
                    </div>
                    <div className="text-xs text-white/50">
                      {event.count} {activeTab === 'participants' ? 'participants' : 'organizers'} ·{' '}
                      {((event.count / total) * 100).toFixed(1)}%
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-white/40 border-t border-white/[0.07] pt-4 mt-6">
          Click on any chart element to view certificate details
        </div>
      </div>
    );
  };

  const renderBarChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;

    return (
      <div className="bento-card p-6 sm:p-8">
        <div className="space-y-3.5">
          {stats.eventStats.map((event, index) => (
            <button
              key={index}
              onClick={() =>
                router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)
              }
              onMouseEnter={(e) => showTooltip(e, event.eventName, event.count)}
              onMouseLeave={hideTooltip}
              onMouseMove={(e) => showTooltip(e, event.eventName, event.count)}
              className="group w-full text-left hover:bg-white/[0.03] p-4 rounded-none transition border border-white/[0.07] hover:border-[#0099FF]/40"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-semibold text-white text-sm sm:text-base group-hover:text-[#38BDF8] transition-colors">
                  {event.eventName}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[#38BDF8] font-mono font-bold text-lg">
                    {event.count}
                  </span>
                  <span className="text-white/45 text-xs">
                    {activeTab === 'participants' ? 'participants' : 'organizers'}
                  </span>
                </div>
              </div>
              <div className="relative h-6 bg-white/[0.05] rounded-none overflow-hidden">
                <div
                  className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#0099FF] to-[#38BDF8] rounded-none transition-all duration-700"
                  style={{ width: `${(event.count / maxCount) * 100}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-end pr-3">
                  <span className="text-white font-mono text-[11px]">
                    {((event.count / maxCount) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="text-center text-xs text-white/40 border-t border-white/[0.07] pt-4 mt-6">
          Click on any bar to view certificate details
        </div>
      </div>
    );
  };

  const renderHistogram = () => {
    if (!stats || stats.eventStats.length === 0) return null;

    const colors = [
      'from-[#0099FF] to-[#38BDF8]',
      'from-emerald-500 to-teal-400',
      'from-violet-500 to-indigo-400',
      'from-cyan-500 to-sky-400',
      'from-amber-500 to-yellow-400',
      'from-pink-500 to-rose-400',
    ];

    const getGridCols = (length: number) => {
      if (length <= 4) return 'grid-cols-2 md:grid-cols-4';
      if (length <= 6) return 'grid-cols-3 md:grid-cols-6';
      if (length <= 8) return 'grid-cols-4 md:grid-cols-8';
      return 'grid-cols-4 md:grid-cols-10';
    };

    return (
      <div className="bento-card p-6 sm:p-8">
        <div className={`grid ${getGridCols(stats.eventStats.length)} gap-4 items-end justify-items-center`}>
          {stats.eventStats.map((event, index) => {
            const heightPercent = (event.count / maxCount) * 100;
            const color = colors[index % colors.length];

            return (
              <button
                key={index}
                onClick={() =>
                  router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)
                }
                onMouseEnter={(e) => showTooltip(e, event.eventName, event.count)}
                onMouseLeave={hideTooltip}
                onMouseMove={(e) => showTooltip(e, event.eventName, event.count)}
                className="group flex flex-col items-center gap-2.5 hover:scale-105 transition w-full max-w-20"
              >
                <div className="text-sm font-mono font-bold text-white">{event.count}</div>
                <div className="w-full flex flex-col justify-end relative" style={{ height: '180px' }}>
                  <div
                    className={`w-full bg-gradient-to-t ${color} rounded-none transition-all duration-700`}
                    style={{
                      height: `${Math.max(heightPercent, 10)}%`,
                      minHeight: '18px',
                    }}
                  />
                </div>
                <div className="text-[11px] text-center text-white/60 leading-tight w-full truncate">
                  {event.eventName}
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center text-xs text-white/40 border-t border-white/[0.07] pt-4 mt-6">
          Click on any column to view certificate details
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-x-hidden">
      <Navbar variant="admin" activeRoute="statistics" onLogout={handleLogout} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="card-glass p-6 sm:p-8">
          <div className="mb-6">
            <span className="badge badge-info mb-2">Analytics</span>
            <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-white">
              Certificate Statistics
            </h1>
            <p className="text-sm text-white/55 mt-1">
              Real-time metrics across all DOT issued certificates
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center justify-center mb-6">
            <div className="inline-flex bg-white/[0.04] border border-white/[0.08] rounded-none p-1">
              <button
                onClick={() => setActiveTab('participants')}
                className={`px-5 py-2 rounded-none text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'participants'
                    ? 'bg-white text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Participant Statistics
              </button>
              <button
                onClick={() => setActiveTab('organizers')}
                className={`px-5 py-2 rounded-none text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'organizers'
                    ? 'bg-white text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Organizer Statistics
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="rounded-none bg-white/[0.02] border border-white/[0.08] p-5 mb-8">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-4">
              Filters &amp; Visualization
            </h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-white/65 mb-1.5">Event</label>
                <select
                  value={selectedEvent}
                  onChange={(e) => setSelectedEvent(e.target.value)}
                  className="select-field text-sm"
                >
                  <option value="all">All Events</option>
                  {stats?.allEvents.map((event, index) => (
                    <option key={index} value={event}>
                      {event}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-white/65 mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/65 mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/65 mb-1.5">Chart Type</label>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value as ChartType)}
                  className="select-field text-sm"
                >
                  <option value="bar">Bar Chart (Horizontal)</option>
                  <option value="pie">Pie Chart (Proportional)</option>
                  <option value="histogram">Histogram (Grid)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleApplyFilters}
              className="btn-framer-blue mt-4 px-6 py-2.5 text-xs"
            >
              Apply Filters
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="spinner mx-auto" />
              <p className="mt-4 text-sm text-white/55">Loading statistics...</p>
            </div>
          ) : !stats || stats.totalCertificates === 0 ? (
            <div className="text-center py-12">
              <h3 className="font-display text-lg font-semibold text-white mb-1">
                No data available
              </h3>
              <p className="text-sm text-white/50">
                Generate some certificates to see statistics
              </p>
            </div>
          ) : (
            <>
              {/* Total Banner */}
              <div className="bento-card p-7 mb-8 text-center relative overflow-hidden">
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      activeTab === 'participants'
                        ? 'radial-gradient(ellipse at center, rgba(0, 153, 255, 0.16), transparent 70%)'
                        : 'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.18), transparent 70%)',
                  }}
                />
                <p className="relative z-10 text-xs uppercase tracking-widest text-white/55 mb-2">
                  {activeTab === 'participants'
                    ? 'Total Participant Certificates Issued'
                    : 'Total Organizer Certificates Issued'}
                </p>
                <p className="relative z-10 font-display text-5xl font-bold text-white">
                  {activeTab === 'participants'
                    ? stats.totalCertificates
                    : stats.totalOrganizerCertificates || 0}
                </p>
              </div>

              {/* Chart */}
              <div className="mb-10">
                <div className="mb-4">
                  <h3 className="font-display text-xl font-bold text-white">
                    {chartType === 'bar' && 'Event Participation Overview'}
                    {chartType === 'pie' && 'Event Distribution Analysis'}
                    {chartType === 'histogram' && 'Event Comparison Chart'}
                  </h3>
                </div>
                {chartType === 'bar' && renderBarChart()}
                {chartType === 'pie' && renderPieChart()}
                {chartType === 'histogram' && renderHistogram()}
              </div>

              {/* Achievement / Role Distribution */}
              {((activeTab === 'participants' && stats.gradeStats.length > 0) ||
                (activeTab === 'organizers' &&
                  stats.organizerRoleStats &&
                  stats.organizerRoleStats.length > 0)) && (
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-4">
                    {activeTab === 'participants'
                      ? 'Achievement Distribution'
                      : 'Organizer Role Distribution'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {(activeTab === 'participants'
                      ? stats.gradeStats
                      : stats.organizerRoleStats || []
                    ).map((item, index) => {
                      const total =
                        activeTab === 'participants'
                          ? stats.totalCertificates
                          : stats.totalOrganizerCertificates || 0;
                      return (
                        <div key={index} className="bento-card p-5 text-center">
                          <div className="font-display text-3xl font-bold text-[#38BDF8] mb-1">
                            {item.count}
                          </div>
                          <p className="font-semibold text-sm text-white">
                            {activeTab === 'participants'
                              ? (item as any).grade
                              : (item as any).role}
                          </p>
                          <p className="text-xs text-white/45 mt-1">
                            {total > 0 ? ((item.count / total) * 100).toFixed(1) : '0.0'}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Organizer Category Distribution */}
              {activeTab === 'organizers' &&
                stats.organizerCategoryStats &&
                stats.organizerCategoryStats.length > 0 && (
                  <div className="mt-8">
                    <h3 className="font-display text-xl font-bold text-white mb-4">
                      Category Distribution
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {stats.organizerCategoryStats.map((category, index) => {
                        const total = stats.totalOrganizerCertificates || 0;
                        return (
                          <div key={index} className="bento-card p-5 text-center">
                            <div className="font-display text-3xl font-bold text-violet-400 mb-1">
                              {category.count}
                            </div>
                            <p className="font-semibold text-sm text-white">
                              {category.category}
                            </p>
                            <p className="text-xs text-white/45 mt-1">
                              {total > 0 ? ((category.count / total) * 100).toFixed(1) : '0.0'}%
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
            </>
          )}
        </div>
      </main>

      {/* Tooltip */}
      {tooltip.show && (
        <div
          className="fixed z-50 bg-[#111111] border border-white/15 text-white px-3 py-2 rounded-none shadow-2xl pointer-events-none"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="text-xs font-semibold">{tooltip.eventName}</div>
          <div className="text-[11px] text-white/70">
            {tooltip.content} · {tooltip.percentage.toFixed(1)}%
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
