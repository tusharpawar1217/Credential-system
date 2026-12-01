import React from 'react';
import Head from 'next/head';
import Link from 'next/link';

const MaintenancePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <Head>
        <title>Under Maintenance - CertiVerse</title>
        <meta name="theme-color" content="#000000" />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="max-w-2xl w-full text-center space-y-8">
        {/* Animated Maintenance Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-none bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-2 border-amber-500/40 flex items-center justify-center">
              <svg className="w-12 h-12 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 animate-pulse" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            System Under Maintenance
          </h1>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-none bg-amber-500/10 border border-amber-500/30">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-sm text-amber-400 font-medium">Service Temporarily Unavailable</span>
          </div>
        </div>

        {/* Description */}
        <div className="max-w-lg mx-auto space-y-4">
          <p className="text-lg text-white/70 leading-relaxed">
            We're performing scheduled maintenance to improve your experience. 
            Our team is working hard to get everything back online as quickly as possible.
          </p>
          
          <div className="bg-white/[0.03] border border-white/[0.08] rounded-none p-6 space-y-3 text-left">
            <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider">
              What's happening?
            </h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Database optimization and updates
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                System performance improvements
              </li>
              <li className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 text-amber-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Security enhancements
              </li>
            </ul>
          </div>
        </div>

        {/* Expected Time */}
        <div className="space-y-3">
          <p className="text-sm text-white/50">
            Expected completion time: <span className="text-white/70 font-semibold">Within 1 hour</span>
          </p>
          <p className="text-xs text-white/40">
            We'll be back online shortly. Thank you for your patience.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-none text-sm font-medium bg-white text-black hover:bg-white/90 transition-all shadow-lg"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Check Status
          </button>
          
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-none text-sm font-medium text-white/70 hover:text-white border border-white/[0.1] hover:border-white/[0.2] transition-all"
          >
            Go to Homepage
          </Link>
        </div>

        {/* Contact Support */}
        <div className="border-t border-white/[0.08] pt-6 space-y-2">
          <p className="text-xs text-white/40">
            Need immediate assistance?
          </p>
          <div className="flex items-center justify-center gap-4 text-sm">
            <a 
              href="mailto:support@certiverse.com" 
              className="text-[#0099FF] hover:text-[#0099FF]/80 transition-colors inline-flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Support
            </a>
            <span className="text-white/20">|</span>
            <a 
              href="tel:+918485833673" 
              className="text-[#0099FF] hover:text-[#0099FF]/80 transition-colors inline-flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Call Us
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-8">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} CertiVerse · Professional Certificate Platform
          </p>
        </div>
      </div>
    </div>
  );
};

export default MaintenancePage;
