import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface Statistics {
  totalCertificates: number;
  allEvents: string[];
  eventStats: { eventName: string; count: number }[];
  gradeStats: { grade: string; count: number }[];
  dateStats: { date: string; count: number }[];
}

type ChartType = 'bar' | 'pie' | 'histogram';

export default function Home() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartType, setChartType] = useState<ChartType>('bar');

  const fetchStatistics = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedEvent !== 'all') params.append('eventName', selectedEvent);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    fetch(`/api/statistics?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load statistics:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const handleApplyFilters = () => {
    fetchStatistics();
  };

  const maxCount = stats?.eventStats.reduce((max, item) => Math.max(max, item.count), 0) || 1;

  // Render Pie Chart
  const renderPieChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const total = stats.eventStats.reduce((sum, item) => sum + item.count, 0);
    let currentAngle = 0;
    const colors = ['#14B8A6', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'];
    
    return (
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="relative w-64 h-64">
          <svg viewBox="0 0 100 100" className="transform -rotate-90">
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
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                />
              );
            })}
          </svg>
        </div>
        <div className="flex-1 space-y-2">
          {stats.eventStats.map((event, index) => (
            <div key={index} className="flex items-center gap-3">
              <div 
                className="w-4 h-4 rounded-full" 
                style={{ backgroundColor: colors[index % colors.length] }}
              ></div>
              <span className="font-medium">{event.eventName}</span>
              <span className="text-gray-500">({event.count})</span>
              <span className="text-sm text-gray-400">
                {((event.count / total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Render Bar Chart
  const renderBarChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    return (
      <div className="space-y-4">
        {stats.eventStats.map((event, index) => (
          <div key={index} className="group">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-700">{event.eventName}</span>
              <span className="text-teal-600 font-bold">{event.count} participants</span>
            </div>
            <div className="relative h-8 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-teal-500 to-green-500 rounded-full transition-all duration-1000 ease-out group-hover:from-teal-600 group-hover:to-green-600"
                style={{ width: `${(event.count / maxCount) * 100}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Render Histogram
  const renderHistogram = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    return (
      <div className="flex items-end justify-around gap-4 h-64">
        {stats.eventStats.map((event, index) => {
          const height = (event.count / maxCount) * 100;
          const colors = ['bg-teal-500', 'bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'];
          
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="text-sm font-bold text-gray-700">{event.count}</div>
              <div 
                className={`w-full ${colors[index % colors.length]} rounded-t-lg transition-all duration-1000 hover:opacity-80 cursor-pointer`}
                style={{ height: `${height}%` }}
              ></div>
              <div className="text-xs text-center text-gray-600 font-medium max-w-full truncate px-1">
                {event.eventName}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-center gap-8 mb-12">
          <div className="transform hover:scale-110 transition-transform duration-300">
            <Image src="/sppu-logo.png" alt="SPPU Logo" width={80} height={80} className="object-contain drop-shadow-lg" />
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-green-600">
              DOT Certificate Platform
            </h1>
            <p className="text-lg md:text-xl text-teal-700 font-medium">Department of Technology</p>
            <p className="text-md text-gray-600">Savitribai Phule Pune University</p>
          </div>
          <div className="transform hover:scale-110 transition-transform duration-300">
            <Image src="/dot-logo.png" alt="DOT Logo" width={80} height={80} className="object-contain drop-shadow-lg" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Hero Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 mb-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4">
                <svg className="w-16 h-16 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Secure Digital Certificates</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Official digital certificates for DOT events, competitions, and achievements.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/verify" className="group inline-flex items-center justify-center bg-gradient-to-r from-teal-600 to-teal-700 text-white px-8 py-4 rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all text-lg font-semibold shadow-lg">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Verify Certificate
              </Link>
              <Link href="/login" className="group inline-flex items-center justify-center bg-gradient-to-r from-gray-700 to-gray-800 text-white px-8 py-4 rounded-xl hover:from-gray-800 hover:to-gray-900 transition-all text-lg font-semibold shadow-lg">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Admin Login
              </Link>
            </div>
          </div>

          {/* Statistics Section */}
          {!loading && stats && stats.totalCertificates > 0 && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 mb-8 border border-white/20">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Event Statistics</h2>
                <p className="text-gray-600">Real-time participation data across all DOT events</p>
              </div>

              {/* Filters */}
              <div className="bg-gray-50 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Filters & Visualization</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  {/* Event Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event</label>
                    <select
                      value={selectedEvent}
                      onChange={(e) => setSelectedEvent(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                      <option value="all">All Events</option>
                      {stats.allEvents.map((event, index) => (
                        <option key={index} value={event}>{event}</option>
                      ))}
                    </select>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>

                  {/* Chart Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Chart Type</label>
                    <select
                      value={chartType}
                      onChange={(e) => setChartType(e.target.value as ChartType)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                      <option value="bar">Bar Chart</option>
                      <option value="pie">Pie Chart</option>
                      <option value="histogram">Histogram</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleApplyFilters}
                  className="mt-4 bg-gradient-to-r from-teal-600 to-green-600 text-white px-6 py-2 rounded-lg hover:from-teal-700 hover:to-green-700 transition-all font-semibold"
                >
                  Apply Filters
                </button>
              </div>

              {/* Total Certificates */}
              <div className="bg-gradient-to-r from-teal-500 to-green-500 rounded-xl p-6 mb-8 text-white text-center">
                <p className="text-lg font-medium mb-2">Total Certificates Issued</p>
                <p className="text-5xl font-bold">{stats.totalCertificates}</p>
              </div>

              {/* Chart Display */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  {chartType === 'bar' && 'Participation by Event'}
                  {chartType === 'pie' && 'Event Distribution'}
                  {chartType === 'histogram' && 'Event Comparison'}
                </h3>
                {chartType === 'bar' && renderBarChart()}
                {chartType === 'pie' && renderPieChart()}
                {chartType === 'histogram' && renderHistogram()}
              </div>

              {/* Achievement Distribution */}
              {stats.gradeStats.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Achievement Distribution</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {stats.gradeStats.map((grade, index) => {
                      const colors = ['from-yellow-400 to-orange-500', 'from-blue-400 to-indigo-500', 'from-green-400 to-teal-500', 'from-purple-400 to-pink-500'];
                      const color = colors[index % colors.length];
                      return (
                        <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-shadow border border-gray-100">
                          <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-2xl`}>
                            {grade.count}
                          </div>
                          <p className="text-center font-semibold text-gray-800">{grade.grade}</p>
                          <p className="text-center text-sm text-gray-500 mt-1">
                            {((grade.count / stats.totalCertificates) * 100).toFixed(1)}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 duration-300 border border-white/20">
              <div className="bg-gradient-to-br from-teal-100 to-teal-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">100% Secure</h3>
              <p className="text-gray-600">Blockchain-inspired security with unique credential IDs</p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 duration-300 border border-white/20">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Instant Verification</h3>
              <p className="text-gray-600">Verify any certificate in seconds</p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 duration-300 border border-white/20">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Easy Sharing</h3>
              <p className="text-gray-600">Share on LinkedIn with one click</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
