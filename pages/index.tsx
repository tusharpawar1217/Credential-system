import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface Statistics {
  totalCertificates: number;
  eventStats: { eventName: string; count: number }[];
  gradeStats: { grade: string; count: number }[];
}

export default function Home() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/statistics')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load statistics:', err);
        setLoading(false);
      });
  }, []);

  // Calculate max count for bar chart scaling
  const maxCount = stats?.eventStats.reduce((max, item) => Math.max(max, item.count), 0) || 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header with Logos */}
        <div className="flex items-center justify-center gap-8 mb-12 animate-fade-in">
          <div className="transform hover:scale-110 transition-transform duration-300">
            <Image 
              src="/sppu-logo.png" 
              alt="SPPU Logo" 
              width={80} 
              height={80}
              className="object-contain drop-shadow-lg"
            />
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-green-600">
              DOT Certificate Platform
            </h1>
            <p className="text-lg md:text-xl text-teal-700 font-medium">
              Department of Technology
            </p>
            <p className="text-md text-gray-600">
              Savitribai Phule Pune University
            </p>
          </div>
          <div className="transform hover:scale-110 transition-transform duration-300">
            <Image 
              src="/dot-logo.png" 
              alt="DOT Logo" 
              width={80} 
              height={80}
              className="object-contain drop-shadow-lg"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {/* Hero Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 mb-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4">
                <svg className="w-16 h-16 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Secure Digital Certificates
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Official digital certificates for DOT events, competitions, and achievements. 
                Each certificate is cryptographically secured and instantly verifiable.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/verify"
                className="group inline-flex items-center justify-center bg-gradient-to-r from-teal-600 to-teal-700 text-white px-8 py-4 rounded-xl hover:from-teal-700 hover:to-teal-800 transition-all text-lg font-semibold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 duration-300"
              >
                <svg className="w-6 h-6 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Verify Certificate
              </Link>
              <Link
                href="/login"
                className="group inline-flex items-center justify-center bg-gradient-to-r from-gray-700 to-gray-800 text-white px-8 py-4 rounded-xl hover:from-gray-800 hover:to-gray-900 transition-all text-lg font-semibold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 duration-300"
              >
                <svg className="w-6 h-6 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

              {/* Total Certificates */}
              <div className="bg-gradient-to-r from-teal-500 to-green-500 rounded-xl p-6 mb-8 text-white text-center">
                <p className="text-lg font-medium mb-2">Total Certificates Issued</p>
                <p className="text-5xl font-bold">{stats.totalCertificates}</p>
              </div>

              {/* Event Participation Bar Chart */}
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Participation by Event</h3>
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
              </div>

              {/* Achievement Distribution Pie Chart (Visual Representation) */}
              {stats.gradeStats.length > 0 && (
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Achievement Distribution</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {stats.gradeStats.map((grade, index) => {
                      const colors = [
                        'from-yellow-400 to-orange-500',
                        'from-blue-400 to-indigo-500',
                        'from-green-400 to-teal-500',
                        'from-purple-400 to-pink-500',
                        'from-red-400 to-rose-500',
                        'from-cyan-400 to-blue-500'
                      ];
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
              <p className="text-gray-600">Blockchain-inspired security with unique credential IDs and QR codes</p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 duration-300 border border-white/20">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Instant Verification</h3>
              <p className="text-gray-600">Verify any certificate in seconds using credential ID or QR code</p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 duration-300 border border-white/20">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Easy Sharing</h3>
              <p className="text-gray-600">Share certificates on LinkedIn and social media with one click</p>
            </div>
          </div>

          {/* About DOT Section */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 border border-white/20">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">About Department of Technology</h2>
            <div className="prose prose-lg max-w-none text-gray-600">
              <p className="mb-4">
                The Department of Technology at Savitribai Phule Pune University is committed to fostering innovation, 
                technical excellence, and professional development among students and faculty.
              </p>
              <p className="mb-4">
                Through various events, workshops, and competitions, we provide platforms for students to showcase 
                their skills, learn new technologies, and connect with industry professionals.
              </p>
              <p>
                Our digital certificate platform ensures that every achievement is properly recognized, securely stored, 
                and easily verifiable by employers and institutions worldwide.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
