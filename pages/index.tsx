import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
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
        <div className="flex items-center justify-center gap-8 mb-12 animate-slide-down">
          <div className="transform hover:scale-110 transition-transform duration-300 animate-float">
            <Image src="/sppu-logo.png" alt="SPPU Logo" width={80} height={80} className="object-contain mix-blend-multiply" />
          </div>
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-green-600">
              DOT Certificate Platform
            </h1>
            <p className="text-lg md:text-xl text-teal-700 font-medium">Department of Technology</p>
            <p className="text-md text-gray-600">Savitribai Phule Pune University</p>
          </div>
          <div className="transform hover:scale-110 transition-transform duration-300 animate-float animation-delay-400">
            <Image src="/dot-logo.png" alt="DOT Logo" width={80} height={80} className="object-contain mix-blend-multiply" />
          </div>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Hero Card */}
          <div className="card-glass p-8 md:p-12 mb-8 animate-slide-up">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4 animate-pulse-glow">
                <svg className="w-16 h-16 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">Secure Digital Certificates</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Official digital certificates for DOT events, competitions, and achievements. Verify authenticity instantly with our secure platform.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/verify" className="btn-primary group inline-flex items-center justify-center">
                <svg className="w-6 h-6 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Verify Certificate
              </Link>
              <Link href="/login" className="btn-secondary group inline-flex items-center justify-center">
                <svg className="w-6 h-6 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Admin Login
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="card p-6 hover:scale-105 transition-all duration-300 animate-slide-up animation-delay-200">
              <div className="bg-gradient-to-br from-teal-100 to-teal-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">100% Secure</h3>
              <p className="text-gray-600">Blockchain-inspired security with unique credential IDs and tamper-proof verification</p>
            </div>

            <div className="card p-6 hover:scale-105 transition-all duration-300 animate-slide-up animation-delay-400">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Instant Verification</h3>
              <p className="text-gray-600">Verify any certificate in seconds using credential ID or QR code scanning</p>
            </div>

            <div className="card p-6 hover:scale-105 transition-all duration-300 animate-slide-up animation-delay-600">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-14 h-14 rounded-lg flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Easy Sharing</h3>
              <p className="text-gray-600">Share certificates on LinkedIn with one click and showcase your achievements</p>
            </div>
          </div>

          {/* How It Works */}
          <div className="card p-8 mb-8 animate-slide-up animation-delay-800">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">How It Works</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-gradient-to-br from-teal-500 to-green-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg">
                  1
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Receive Certificate</h4>
                <p className="text-sm text-gray-600">Get your digital certificate via email after event completion</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg">
                  2
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Find Credential ID</h4>
                <p className="text-sm text-gray-600">Locate the unique credential ID on your certificate</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg">
                  3
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Verify Online</h4>
                <p className="text-sm text-gray-600">Enter credential ID on our platform to verify authenticity</p>
              </div>
              <div className="text-center">
                <div className="bg-gradient-to-br from-orange-500 to-yellow-500 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg">
                  4
                </div>
                <h4 className="font-semibold text-gray-800 mb-2">Share & Download</h4>
                <p className="text-sm text-gray-600">Download PDF or share directly to LinkedIn profile</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-6 mb-8 animate-fade-in animation-delay-1000">
            <div className="card p-6 text-center bg-white shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-gradient-to-br from-teal-100 to-teal-200 w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-1">100%</div>
              <div className="text-gray-500 text-sm">Secure & Verified</div>
            </div>
            <div className="card p-6 text-center bg-white shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-1">24/7</div>
              <div className="text-gray-500 text-sm">Always Available</div>
            </div>
            <div className="card p-6 text-center bg-white shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-1">Instant</div>
              <div className="text-gray-500 text-sm">Verification</div>
            </div>
          </div>

          {/* Footer CTA */}
          <div className="card-glass p-8 text-center animate-fade-in animation-delay-1000">
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Ready to Verify?</h3>
            <p className="text-gray-600 mb-6">Enter your credential ID to verify your certificate now</p>
            <Link href="/verify" className="btn-primary inline-flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Verify Now
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-gray-600">
            <p className="font-semibold text-gray-800 mb-1">Department of Technology</p>
            <p>Savitribai Phule Pune University, Pune</p>
            <p className="text-sm mt-4 text-gray-500">© 2026 DOT Certificate Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
