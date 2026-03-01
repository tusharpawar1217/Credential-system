import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-green-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
        
        {/* Geometric Patterns */}
        <div className="absolute top-0 right-0 w-96 h-96 opacity-5">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="#0D9488" d="M44.7,-76.4C58.8,-69.2,71.8,-59.1,79.6,-45.8C87.4,-32.6,90,-16.3,88.5,-0.9C87,14.6,81.4,29.2,73.1,42.8C64.8,56.4,53.8,69,40.4,76.8C27,84.6,11.2,87.6,-4.8,85.9C-20.8,84.2,-41.6,77.8,-56.2,66.8C-70.8,55.8,-79.2,40.2,-83.8,23.4C-88.4,6.6,-89.2,-11.4,-84.2,-28.2C-79.2,-45,-68.4,-60.6,-54.2,-67.8C-40,-75,-22.4,-73.8,-6.2,-73.6C10,-73.4,30.6,-83.6,44.7,-76.4Z" transform="translate(100 100)" />
          </svg>
        </div>
        <div className="absolute bottom-0 left-0 w-96 h-96 opacity-5">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="#059669" d="M39.5,-65.5C51.4,-58.1,61.3,-47.3,68.4,-34.8C75.5,-22.3,79.8,-8.1,79.3,6.2C78.8,20.5,73.5,35,64.8,47.2C56.1,59.4,44,69.3,30.4,74.8C16.8,80.3,1.7,81.4,-13.2,79.2C-28.1,77,-42.8,71.5,-55.3,62.4C-67.8,53.3,-78.1,40.6,-82.7,26.2C-87.3,11.8,-86.2,-4.3,-80.8,-18.5C-75.4,-32.7,-65.7,-45,-53.4,-52.8C-41.1,-60.6,-26.2,-64,-11.8,-66.8C2.6,-69.6,27.6,-72.9,39.5,-65.5Z" transform="translate(100 100)" />
          </svg>
        </div>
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
          {/* Hero Card with Glass Effect */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 md:p-12 mb-8 border border-white/20 animate-slide-up">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-teal-100 to-green-100 p-4 rounded-full mb-4 animate-bounce-slow">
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
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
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

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20 animate-slide-up animation-delay-200">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-12 h-12 rounded-lg flex items-center justify-center mb-4 transform hover:rotate-12 transition-transform">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Secure & Authentic</h3>
              <p className="text-gray-600">
                Each certificate has a unique credential ID and QR code for instant verification
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20 animate-slide-up animation-delay-400">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-12 h-12 rounded-lg flex items-center justify-center mb-4 transform hover:rotate-12 transition-transform">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Instant Delivery</h3>
              <p className="text-gray-600">
                Certificates are generated and emailed to recipients in real-time
              </p>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-white/20 animate-slide-up animation-delay-600">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-12 h-12 rounded-lg flex items-center justify-center mb-4 transform hover:rotate-12 transition-transform">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Professional Design</h3>
              <p className="text-gray-600">
                Beautiful, print-ready certificates with official DOT and SPPU branding
              </p>
            </div>
          </div>

          {/* About DOT Section with Gradient */}
          <div className="bg-gradient-to-r from-teal-600 via-green-600 to-teal-600 rounded-2xl shadow-2xl p-8 md:p-12 text-white relative overflow-hidden animate-slide-up animation-delay-800">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32"></div>
            
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-6 text-center">About Department of Technology</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
                  <h3 className="text-xl font-semibold mb-3 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Our Mission
                  </h3>
                  <p className="text-teal-50 leading-relaxed">
                    The Department of Technology at SPPU is dedicated to fostering innovation, 
                    technical excellence, and skill development among students through various 
                    events, competitions, and workshops.
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all">
                  <h3 className="text-xl font-semibold mb-3 flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    What We Do
                  </h3>
                  <p className="text-teal-50 leading-relaxed">
                    We organize tech events like NEXUX TANTRA, hackathons, coding competitions, 
                    and technical workshops. This platform ensures every participant receives 
                    verifiable digital certificates for their achievements.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 text-center hover:shadow-xl transition-all transform hover:scale-105 border border-white/20">
              <div className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-teal-700 bg-clip-text text-transparent mb-1">100%</div>
              <div className="text-sm text-gray-600 font-medium">Secure</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 text-center hover:shadow-xl transition-all transform hover:scale-105 border border-white/20">
              <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent mb-1">24/7</div>
              <div className="text-sm text-gray-600 font-medium">Verification</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 text-center hover:shadow-xl transition-all transform hover:scale-105 border border-white/20">
              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent mb-1">Instant</div>
              <div className="text-sm text-gray-600 font-medium">Delivery</div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 text-center hover:shadow-xl transition-all transform hover:scale-105 border border-white/20">
              <div className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-700 bg-clip-text text-transparent mb-1">Official</div>
              <div className="text-sm text-gray-600 font-medium">SPPU DOT</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-8 mt-12 relative z-10">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg font-semibold mb-2">Department of Technology</p>
          <p className="text-gray-400 mb-4">Savitribai Phule Pune University, Pune</p>
          <p className="text-sm text-gray-500">
            © 2024 DOT SPPU. All rights reserved. | Secure Digital Certificates
          </p>
        </div>
      </footer>
    </div>
  );
}
