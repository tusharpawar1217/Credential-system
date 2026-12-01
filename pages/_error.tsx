import React from 'react';
import { NextPage, NextPageContext } from 'next';
import Head from 'next/head';
import Link from 'next/link';

interface ErrorProps {
  statusCode?: number;
  message?: string;
}

const ErrorPage: NextPage<ErrorProps> = ({ statusCode, message }) => {
  // Check if it's a server error (5xx) or database-related error
  const isServerError = statusCode && statusCode >= 500;
  const isDatabaseError = message?.toLowerCase().includes('database') || 
                          message?.toLowerCase().includes('mongodb') ||
                          message?.toLowerCase().includes('connection');

  const showMaintenance = isServerError || isDatabaseError;

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <Head>
        <title>
          {showMaintenance ? 'Under Maintenance' : 'Error'} - CertiVerse
        </title>
        <meta name="theme-color" content="#000000" />
      </Head>

      <div className="max-w-2xl w-full text-center space-y-6">
        {/* Icon */}
        <div className="flex justify-center">
          {showMaintenance ? (
            <div className="w-20 h-20 rounded-none bg-amber-500/10 border-2 border-amber-500/30 flex items-center justify-center">
              <svg className="w-10 h-10 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          ) : (
            <div className="w-20 h-20 rounded-none bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
              <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            {showMaintenance ? 'Under Maintenance' : 'Something Went Wrong'}
          </h1>
          <p className="text-lg text-white/50">
            {statusCode && <span className="font-mono">Error {statusCode}</span>}
          </p>
        </div>

        {/* Message */}
        <div className="max-w-md mx-auto space-y-4">
          {showMaintenance ? (
            <>
              <p className="text-white/65 leading-relaxed">
                Our system is currently undergoing scheduled maintenance. We're working hard to improve your experience.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-none bg-white/[0.04] border border-white/[0.08] text-sm">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-white/60">We'll be back shortly</span>
              </div>
            </>
          ) : (
            <p className="text-white/65 leading-relaxed">
              {message || 'An unexpected error occurred. Please try again later.'}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-none text-sm font-medium bg-white text-black hover:bg-white/90 transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Go to Homepage
          </Link>
          
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-none text-sm font-medium text-white/70 hover:text-white border border-white/[0.1] hover:border-white/[0.2] transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Try Again
          </button>
        </div>

        {/* Help Text */}
        <p className="text-xs text-white/40 pt-6">
          If the problem persists, please contact support at{' '}
          <a href="mailto:support@certiverse.com" className="text-[#0099FF] hover:underline">
            support@certiverse.com
          </a>
        </p>
      </div>
    </div>
  );
};

ErrorPage.getInitialProps = ({ res, err }: NextPageContext) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  const message = err?.message;
  return { statusCode, message };
};

export default ErrorPage;
