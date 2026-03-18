import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';

export default function VerifySearch() {
  const [credentialId, setCredentialId] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (credentialId.trim()) {
      router.push(`/verify/${credentialId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Image src="/dot-logo.png" alt="DOT Logo" width={40} height={40} className="object-contain mix-blend-multiply" />
            <div>
              <h1 className="text-lg font-bold text-gray-800">DOT Certificate Platform</h1>
              <p className="text-xs text-gray-600">Verification Portal</p>
            </div>
          </Link>
          <Link href="/" className="text-teal-600 hover:text-teal-700 font-medium transition-colors flex items-center">
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Home
          </Link>
        </div>
      </nav>

      <div className="relative z-10 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-2xl">
          {/* Main Verification Card */}
          <div className="card-glass p-8 md:p-12 mb-8 animate-slide-up">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4 animate-pulse-glow">
                <svg className="w-16 h-16 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-3">Verify Certificate</h2>
              <p className="text-gray-600 text-lg">Enter the credential ID to verify authenticity</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-3 text-center">
                  Credential ID
                </label>
                <input
                  type="text"
                  value={credentialId}
                  onChange={(e) => setCredentialId(e.target.value.toUpperCase())}
                  placeholder="DOT-SPPU-XXXXXXXX"
                  className="input-field text-center text-xl font-mono tracking-wider"
                  required
                />
                <p className="text-sm text-gray-500 mt-3 text-center flex items-center justify-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Format: DOT-SPPU-XXXXXXXX
                </p>
              </div>

              <button
                type="submit"
                className="btn-primary w-full text-lg py-4"
              >
                <svg className="w-6 h-6 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Verify Certificate
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-gray-200 text-center">
              <p className="text-sm text-gray-600 mb-2">Issued by</p>
              <p className="font-semibold text-gray-800">Department of Technology</p>
              <p className="text-gray-600">Savitribai Phule Pune University</p>
            </div>
          </div>

          {/* How to Verify Section */}
          <div className="card p-8 animate-slide-up animation-delay-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <svg className="w-7 h-7 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              How to Verify
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-br from-teal-50 to-green-50 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 bg-gradient-to-br from-teal-500 to-green-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Find Credential ID</h4>
                  <p className="text-gray-600 text-sm">
                    The credential ID is printed on your certificate in the format DOT-SPPU-XXXXXXXX
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 bg-gradient-to-br from-blue-500 to-indigo-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Enter Credential ID</h4>
                  <p className="text-gray-600 text-sm">
                    Type or paste the credential ID in the verification field above
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">View Results</h4>
                  <p className="text-gray-600 text-sm">
                    If valid, you'll see certificate details and can download the original PDF
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 rounded-xl bg-gradient-to-br from-orange-50 to-yellow-50 hover:shadow-md transition-shadow">
                <div className="flex-shrink-0 bg-gradient-to-br from-orange-500 to-yellow-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg shadow-lg">
                  4
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-1">Scan QR Code</h4>
                  <p className="text-gray-600 text-sm">
                    Alternatively, scan the QR code on the certificate to verify instantly
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-4 mt-8 animate-fade-in animation-delay-400">
            <div className="card p-6 text-center hover:scale-105 transition-transform">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">Instant Verification</h4>
              <p className="text-sm text-gray-600">Results in seconds</p>
            </div>

            <div className="card p-6 text-center hover:scale-105 transition-transform">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">100% Secure</h4>
              <p className="text-sm text-gray-600">Tamper-proof records</p>
            </div>

            <div className="card p-6 text-center hover:scale-105 transition-transform">
              <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">Always Available</h4>
              <p className="text-sm text-gray-600">24/7 access</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
