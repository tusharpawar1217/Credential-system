import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Statistics {
  totalCertificates: number;
  allEvents: string[];
  eventStats: { eventName: string; count: number }[];
  gradeStats: { grade: string; count: number }[];
  // Organizer-specific stats
  totalOrganizerCertificates: number;
  organizerRoleStats: { role: string; count: number }[];
  organizerCategoryStats: { category: string; count: number }[];
}

type ChartType = 'bar' | 'pie' | 'histogram' | 'donut' | 'area' | 'line';

export default function Statistics() {
  const router = useRouter();
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [activeTab, setActiveTab] = useState<'participants' | 'organizers'>('participants');

  const fetchStatistics = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedEvent !== 'all') params.append('eventName', selectedEvent);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    params.append('type', activeTab); // Add tab type to API call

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
  }, [activeTab]); // Refetch when tab changes

  const handleApplyFilters = () => {
    fetchStatistics();
  };

  const handleLogout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    router.push('/login');
  };

  const maxCount = stats?.eventStats.reduce((max, item) => Math.max(max, item.count), 0) || 1;

  // Render Pie Chart - Enhanced with better layout
  const renderPieChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const total = stats.eventStats.reduce((sum, item) => sum + item.count, 0);
    let currentAngle = 0;
    const colors = [
      '#14B8A6', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B',
      '#EF4444', '#6366F1', '#84CC16', '#06B6D4', '#F97316', '#8B5A2B'
    ];

    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Pie Chart */}
          <div className="relative w-80 h-80 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full drop-shadow-lg">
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
                    className="hover:opacity-80 transition-all duration-300 cursor-pointer hover:scale-105"
                    style={{ transformOrigin: '50% 50%' }}
                    onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                  />
                );
              })}
            </svg>
            
            {/* Center Total */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center bg-white rounded-full w-24 h-24 flex items-center justify-center shadow-lg">
                <div>
                  <div className="text-2xl font-bold text-gray-800">{total}</div>
                  <div className="text-xs text-gray-600">Total</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex-1 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
              {stats.eventStats.map((event, index) => (
                <button
                  key={index}
                  onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                  className="flex items-center gap-3 w-full hover:bg-gray-50 p-3 rounded-lg transition-all duration-200 text-left border border-transparent hover:border-gray-200 hover:shadow-md"
                >
                  <div 
                    className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm" 
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-gray-800 truncate">{event.eventName}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-medium">{event.count} participants</span>
                      <span>•</span>
                      <span>{((event.count / total) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4 mt-6">
          Click on any chart element to view participant details
        </div>
      </div>
    );
  };

  // Render Bar Chart - Modern Column Chart
  const renderBarChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const colors = [
      'bg-gradient-to-t from-teal-500 to-teal-400',
      'bg-gradient-to-t from-green-500 to-green-400', 
      'bg-gradient-to-t from-blue-500 to-blue-400',
      'bg-gradient-to-t from-purple-500 to-purple-400',
      'bg-gradient-to-t from-pink-500 to-pink-400',
      'bg-gradient-to-t from-orange-500 to-orange-400',
      'bg-gradient-to-t from-red-500 to-red-400',
      'bg-gradient-to-t from-indigo-500 to-indigo-400',
      'bg-gradient-to-t from-yellow-500 to-yellow-400',
      'bg-gradient-to-t from-cyan-500 to-cyan-400'
    ];
    
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex items-end justify-center gap-3 h-80 mb-6 overflow-x-auto pb-4">
          {stats.eventStats.map((event, index) => {
            const heightPercent = (event.count / maxCount) * 100;
            const color = colors[index % colors.length];
            
            return (
              <button
                key={index}
                onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                className="group flex flex-col items-center gap-3 hover:scale-105 transition-all duration-300 min-w-0 flex-shrink-0"
                style={{ width: `${Math.max(60, 100 - stats.eventStats.length * 2)}px` }}
              >
                {/* Count Label */}
                <div className="text-lg font-bold text-gray-700 group-hover:text-gray-900 transition-colors">
                  {event.count}
                </div>
                
                {/* Bar Column */}
                <div className="w-full flex flex-col justify-end relative" style={{ height: '240px' }}>
                  <div 
                    className={`w-full ${color} rounded-t-lg shadow-lg group-hover:shadow-xl transition-all duration-700 ease-out relative overflow-hidden`}
                    style={{ 
                      height: `${Math.max(heightPercent, 8)}%`,
                      minHeight: '20px'
                    }}
                  >
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 group-hover:translate-x-full transition-transform duration-1000"></div>
                    
                    {/* Percentage label inside bar */}
                    {heightPercent > 15 && (
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-white text-xs font-semibold">
                        {((event.count / maxCount) * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Event Name */}
                <div className="text-xs text-center text-gray-600 font-medium max-w-full px-1 leading-tight group-hover:text-gray-800 transition-colors">
                  <div className="break-words">
                    {event.eventName.length > 12 ? 
                      event.eventName.substring(0, 12) + '...' : 
                      event.eventName
                    }
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4">
          Click on any chart element to view participant details
        </div>
      </div>
    );
  };

  // Render Histogram (Flexible Grid Layout)
  const renderHistogram = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const colors = [
      'bg-gradient-to-t from-teal-600 to-teal-400',
      'bg-gradient-to-t from-green-600 to-green-400', 
      'bg-gradient-to-t from-blue-600 to-blue-400',
      'bg-gradient-to-t from-purple-600 to-purple-400',
      'bg-gradient-to-t from-pink-600 to-pink-400',
      'bg-gradient-to-t from-orange-600 to-orange-400',
      'bg-gradient-to-t from-red-600 to-red-400',
      'bg-gradient-to-t from-indigo-600 to-indigo-400',
      'bg-gradient-to-t from-yellow-600 to-yellow-400',
      'bg-gradient-to-t from-cyan-600 to-cyan-400'
    ];
    
    // Determine grid columns based on data length
    const getGridCols = (length: number) => {
      if (length <= 4) return 'grid-cols-2 md:grid-cols-4';
      if (length <= 6) return 'grid-cols-3 md:grid-cols-6';
      if (length <= 8) return 'grid-cols-4 md:grid-cols-8';
      if (length <= 10) return 'grid-cols-5 md:grid-cols-10';
      return 'grid-cols-6 md:grid-cols-12';
    };
    
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className={`grid ${getGridCols(stats.eventStats.length)} gap-4 items-end justify-items-center`}>
          {stats.eventStats.map((event, index) => {
            const heightPercent = (event.count / maxCount) * 100;
            const color = colors[index % colors.length];
            
            return (
              <button
                key={index}
                onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                className="group flex flex-col items-center gap-3 hover:scale-105 transition-all duration-300 w-full max-w-20"
              >
                {/* Count Label */}
                <div className="text-lg font-bold text-gray-700 group-hover:text-gray-900 transition-colors">
                  {event.count}
                </div>
                
                {/* Bar Column */}
                <div className="w-full flex flex-col justify-end relative" style={{ height: '200px' }}>
                  <div 
                    className={`w-full ${color} rounded-t-lg shadow-lg group-hover:shadow-xl transition-all duration-700 ease-out relative overflow-hidden`}
                    style={{ 
                      height: `${Math.max(heightPercent, 10)}%`,
                      minHeight: '20px'
                    }}
                  >
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 group-hover:translate-x-full transition-transform duration-1000"></div>
                  </div>
                </div>
                
                {/* Event Name */}
                <div className="text-xs text-center text-gray-600 font-medium w-full leading-tight group-hover:text-gray-800 transition-colors">
                  <div className="break-words">
                    {event.eventName.length > 10 ? 
                      event.eventName.substring(0, 10) + '...' : 
                      event.eventName
                    }
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4 mt-6">
          Click on any chart element to view participant details
        </div>
      </div>
    );
  };

  // Render Donut Chart - Enhanced
  const renderDonutChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const total = stats.eventStats.reduce((sum, item) => sum + item.count, 0);
    let currentAngle = 0;
    const colors = [
      '#14B8A6', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B',
      '#EF4444', '#6366F1', '#84CC16', '#06B6D4', '#F97316', '#8B5A2B'
    ];

    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Donut Chart */}
          <div className="relative w-80 h-80 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full drop-shadow-lg">
              {stats.eventStats.map((event, index) => {
                const percentage = (event.count / total) * 100;
                const angle = (percentage / 100) * 360;
                const startAngle = currentAngle;
                currentAngle += angle;
                
                const outerRadius = 45;
                const innerRadius = 25;
                
                const x1 = 50 + outerRadius * Math.cos((startAngle * Math.PI) / 180);
                const y1 = 50 + outerRadius * Math.sin((startAngle * Math.PI) / 180);
                const x2 = 50 + outerRadius * Math.cos((currentAngle * Math.PI) / 180);
                const y2 = 50 + outerRadius * Math.sin((currentAngle * Math.PI) / 180);
                
                const x3 = 50 + innerRadius * Math.cos((currentAngle * Math.PI) / 180);
                const y3 = 50 + innerRadius * Math.sin((currentAngle * Math.PI) / 180);
                const x4 = 50 + innerRadius * Math.cos((startAngle * Math.PI) / 180);
                const y4 = 50 + innerRadius * Math.sin((startAngle * Math.PI) / 180);
                
                const largeArc = angle > 180 ? 1 : 0;
                
                return (
                  <path
                    key={index}
                    d={`M ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`}
                    fill={colors[index % colors.length]}
                    className="hover:opacity-80 transition-all duration-300 cursor-pointer hover:scale-105"
                    style={{ transformOrigin: '50% 50%' }}
                    onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                  />
                );
              })}
            </svg>
            
            {/* Center Content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">{total}</div>
                <div className="text-sm text-gray-600 font-medium">Total</div>
                <div className="text-xs text-gray-500">Certificates</div>
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex-1 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
              {stats.eventStats.map((event, index) => (
                <button
                  key={index}
                  onClick={() => router.push(`/certificates?event=${encodeURIComponent(event.eventName)}`)}
                  className="flex items-center gap-3 w-full hover:bg-gray-50 p-3 rounded-lg transition-all duration-200 text-left border border-transparent hover:border-gray-200 hover:shadow-md"
                >
                  <div 
                    className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm" 
                    style={{ backgroundColor: colors[index % colors.length] }}
                  ></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-gray-800 truncate">{event.eventName}</div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-medium">{event.count} participants</span>
                      <span>•</span>
                      <span>{((event.count / total) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4 mt-6">
          Click on any chart element to view participant details
        </div>
      </div>
    );
  };

  // Render Area Chart - Enhanced
  const renderAreaChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const sortedStats = [...stats.eventStats].sort((a, b) => a.count - b.count);
    const maxValue = Math.max(...sortedStats.map(item => item.count));
    const width = 900;
    const height = 400;
    const padding = 80;
    
    const xStep = (width - 2 * padding) / (sortedStats.length - 1);
    
    const points = sortedStats.map((event, index) => {
      const x = padding + index * xStep;
      const y = height - padding - ((event.count / maxValue) * (height - 2 * padding));
      return { x, y, event };
    });
    
    const pathData = `M ${padding} ${height - padding} L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} L ${width - padding} ${height - padding} Z`;
    
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="overflow-x-auto">
          <svg width={width} height={height} className="w-full h-auto min-w-[800px]">
            <defs>
              <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.8"/>
                <stop offset="50%" stopColor="#14B8A6" stopOpacity="0.4"/>
                <stop offset="100%" stopColor="#14B8A6" stopOpacity="0.1"/>
              </linearGradient>
              <filter id="dropShadow">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
              </filter>
            </defs>
            
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
              <g key={index}>
                <line
                  x1={padding}
                  y1={height - padding - ratio * (height - 2 * padding)}
                  x2={width - padding}
                  y2={height - padding - ratio * (height - 2 * padding)}
                  stroke="#E5E7EB"
                  strokeWidth="1"
                  strokeDasharray="5,5"
                />
                <text
                  x={padding - 15}
                  y={height - padding - ratio * (height - 2 * padding) + 5}
                  textAnchor="end"
                  className="text-sm fill-gray-500 font-medium"
                >
                  {Math.round(ratio * maxValue)}
                </text>
              </g>
            ))}
            
            {/* Area */}
            <path
              d={pathData}
              fill="url(#areaGradient)"
              className="cursor-pointer"
              filter="url(#dropShadow)"
            />
            
            {/* Line */}
            <path
              d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
              fill="none"
              stroke="#14B8A6"
              strokeWidth="4"
              filter="url(#dropShadow)"
            />
            
            {/* Data points */}
            {points.map((point, index) => (
              <g key={index}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="8"
                  fill="white"
                  stroke="#14B8A6"
                  strokeWidth="4"
                  className="cursor-pointer hover:r-10 transition-all drop-shadow-lg"
                  onClick={() => router.push(`/certificates?event=${encodeURIComponent(point.event.eventName)}`)}
                />
                <text
                  x={point.x}
                  y={point.y - 20}
                  textAnchor="middle"
                  className="text-sm font-bold fill-teal-600"
                >
                  {point.event.count}
                </text>
              </g>
            ))}
            
            {/* X-axis labels */}
            {points.map((point, index) => (
              <text
                key={index}
                x={point.x}
                y={height - padding + 25}
                textAnchor="middle"
                className="text-sm fill-gray-600 font-medium"
              >
                {point.event.eventName.length > 12 ? point.event.eventName.substring(0, 12) + '...' : point.event.eventName}
              </text>
            ))}
            
            {/* Axis lines */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#374151" strokeWidth="2"/>
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#374151" strokeWidth="2"/>
          </svg>
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4 mt-6">
          Click on any chart element to view participant details
        </div>
      </div>
    );
  };

  // Render Line Chart - Enhanced
  const renderLineChart = () => {
    if (!stats || stats.eventStats.length === 0) return null;
    
    const sortedStats = [...stats.eventStats].sort((a, b) => a.count - b.count);
    const maxValue = Math.max(...sortedStats.map(item => item.count));
    const width = 900;
    const height = 400;
    const padding = 80;
    
    const xStep = (width - 2 * padding) / (sortedStats.length - 1);
    
    const points = sortedStats.map((event, index) => {
      const x = padding + index * xStep;
      const y = height - padding - ((event.count / maxValue) * (height - 2 * padding));
      return { x, y, event };
    });
    
    return (
      <div className="bg-gradient-to-br from-gray-50 to-white p-8 rounded-2xl shadow-lg border border-gray-100">
        <div className="overflow-x-auto">
          <svg width={width} height={height} className="w-full h-auto min-w-[800px]">
            <defs>
              <filter id="dropShadow">
                <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
              </filter>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6"/>
                <stop offset="50%" stopColor="#8B5CF6"/>
                <stop offset="100%" stopColor="#EC4899"/>
              </linearGradient>
            </defs>
            
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
              <g key={index}>
                <line
                  x1={padding}
                  y1={height - padding - ratio * (height - 2 * padding)}
                  x2={width - padding}
                  y2={height - padding - ratio * (height - 2 * padding)}
                  stroke="#E5E7EB"
                  strokeWidth="1"
                  strokeDasharray="5,5"
                />
                <text
                  x={padding - 15}
                  y={height - padding - ratio * (height - 2 * padding) + 5}
                  textAnchor="end"
                  className="text-sm fill-gray-500 font-medium"
                >
                  {Math.round(ratio * maxValue)}
                </text>
              </g>
            ))}
            
            {/* Line */}
            <path
              d={`M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`}
              fill="none"
              stroke="url(#lineGradient)"
              strokeWidth="4"
              className="drop-shadow-sm"
              filter="url(#dropShadow)"
            />
            
            {/* Data points */}
            {points.map((point, index) => (
              <g key={index}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="10"
                  fill="white"
                  stroke="#3B82F6"
                  strokeWidth="4"
                  className="cursor-pointer hover:r-12 transition-all drop-shadow-lg"
                  onClick={() => router.push(`/certificates?event=${encodeURIComponent(point.event.eventName)}`)}
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="4"
                  fill="#3B82F6"
                />
                <text
                  x={point.x}
                  y={point.y - 25}
                  textAnchor="middle"
                  className="text-sm font-bold fill-blue-600"
                >
                  {point.event.count}
                </text>
              </g>
            ))}
            
            {/* X-axis labels */}
            {points.map((point, index) => (
              <text
                key={index}
                x={point.x}
                y={height - padding + 25}
                textAnchor="middle"
                className="text-sm fill-gray-600 font-medium"
              >
                {point.event.eventName.length > 12 ? point.event.eventName.substring(0, 12) + '...' : point.event.eventName}
              </text>
            ))}
            
            {/* Axis lines */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#374151" strokeWidth="2"/>
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#374151" strokeWidth="2"/>
          </svg>
        </div>
        
        {/* Chart Footer */}
        <div className="text-center text-sm text-gray-500 border-t pt-4 mt-6">
          Click on any chart element to view participant details
        </div>
      </div>
    );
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
            <Link href="/certificates" className="text-blue-600 hover:text-blue-800">
              All Certificates
            </Link>
            <Link href="/statistics" className="text-blue-600 hover:text-blue-800 font-semibold">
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
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Certificate Statistics</h2>
          <p className="text-gray-600 mb-6">Real-time data across all DOT certificates</p>

          {/* Tab Switcher */}
          <div className="flex items-center justify-center mb-6">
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
                Participant Statistics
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
                Organizer Statistics
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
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
                  {stats?.allEvents.map((event, index) => (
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
                  <option value="bar">📊 Column Chart (Modern)</option>
                  <option value="pie">🥧 Pie Chart (Proportional)</option>
                  <option value="histogram">📈 Histogram (Flexible Grid)</option>
                  <option value="donut">🍩 Donut Chart (Central Stats)</option>
                  <option value="area">📉 Area Chart (Trend Analysis)</option>
                  <option value="line">📈 Line Chart (Performance)</option>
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

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
              <p className="mt-4 text-gray-600">Loading statistics...</p>
            </div>
          ) : !stats || stats.totalCertificates === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No data available</h3>
              <p className="text-gray-500">Generate some certificates to see statistics</p>
            </div>
          ) : (
            <>
              {/* Total Certificates */}
              <div className={`${activeTab === 'participants' ? 'bg-gradient-to-r from-teal-500 to-green-500' : 'bg-gradient-to-r from-purple-500 to-pink-500'} rounded-xl p-6 mb-8 text-white text-center`}>
                <p className="text-lg font-medium mb-2">
                  {activeTab === 'participants' ? 'Total Participant Certificates Issued' : 'Total Organizer Certificates Issued'}
                </p>
                <p className="text-5xl font-bold">
                  {activeTab === 'participants' ? stats.totalCertificates : stats.totalOrganizerCertificates || 0}
                </p>
              </div>

              {/* Chart Display */}
              <div className="mb-8">
                <div className="text-center mb-6">
                  <h3 className="text-3xl font-bold text-gray-800 mb-2">
                    {chartType === 'bar' && 'Event Participation Overview'}
                    {chartType === 'pie' && 'Event Distribution Analysis'}
                    {chartType === 'histogram' && 'Event Comparison Chart'}
                    {chartType === 'donut' && 'Event Distribution (Donut View)'}
                    {chartType === 'area' && 'Event Participation Trend'}
                    {chartType === 'line' && 'Event Performance Tracking'}
                  </h3>
                  <p className="text-gray-600 text-lg">
                    {chartType === 'bar' && 'Interactive column chart showing participation levels across all events'}
                    {chartType === 'pie' && 'Proportional view of event participation with detailed breakdown'}
                    {chartType === 'histogram' && 'Flexible grid layout comparing event participation levels'}
                    {chartType === 'donut' && 'Circular visualization with central summary statistics'}
                    {chartType === 'area' && 'Trend analysis showing participation growth patterns'}
                    {chartType === 'line' && 'Connected data points highlighting event performance'}
                  </p>
                </div>
                {chartType === 'bar' && renderBarChart()}
                {chartType === 'pie' && renderPieChart()}
                {chartType === 'histogram' && renderHistogram()}
                {chartType === 'donut' && renderDonutChart()}
                {chartType === 'area' && renderAreaChart()}
                {chartType === 'line' && renderLineChart()}
              </div>

              {/* Achievement/Role Distribution */}
              {((activeTab === 'participants' && stats.gradeStats.length > 0) || 
                (activeTab === 'organizers' && stats.organizerRoleStats && stats.organizerRoleStats.length > 0)) && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">
                    {activeTab === 'participants' ? 'Achievement Distribution' : 'Organizer Role Distribution'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {(activeTab === 'participants' ? stats.gradeStats : stats.organizerRoleStats || []).map((item, index) => {
                      const colors = ['from-yellow-400 to-orange-500', 'from-blue-400 to-indigo-500', 'from-green-400 to-teal-500', 'from-purple-400 to-pink-500'];
                      const color = colors[index % colors.length];
                      const totalCount = activeTab === 'participants' ? stats.totalCertificates : stats.totalOrganizerCertificates || 0;
                      return (
                        <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-shadow border border-gray-100">
                          <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-2xl`}>
                            {item.count}
                          </div>
                          <p className="text-center font-semibold text-gray-800">
                            {activeTab === 'participants' ? (item as any).grade : (item as any).role}
                          </p>
                          <p className="text-center text-sm text-gray-500 mt-1">
                            {totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : '0.0'}%
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Organizer Category Distribution (only for organizers tab) */}
              {activeTab === 'organizers' && stats.organizerCategoryStats && stats.organizerCategoryStats.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Category Distribution</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stats.organizerCategoryStats.map((category, index) => {
                      const colors = ['from-teal-400 to-green-500', 'from-red-400 to-pink-500', 'from-blue-400 to-indigo-500', 'from-purple-400 to-pink-500'];
                      const color = colors[index % colors.length];
                      const totalCount = stats.totalOrganizerCertificates || 0;
                      return (
                        <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition-shadow border border-gray-100">
                          <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br ${color} flex items-center justify-center text-white font-bold text-2xl`}>
                            {category.count}
                          </div>
                          <p className="text-center font-semibold text-gray-800">{category.category}</p>
                          <p className="text-center text-sm text-gray-500 mt-1">
                            {totalCount > 0 ? ((category.count / totalCount) * 100).toFixed(1) : '0.0'}%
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
      </div>
    </div>
  );
}
