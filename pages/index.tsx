import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 relative overflow-x-hidden font-sans">

      {/* ── Background blobs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-teal-200 opacity-20 blur-3xl animate-blob" />
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-200 opacity-15 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute -bottom-20 left-1/4 w-[400px] h-[400px] rounded-full bg-cyan-200 opacity-15 blur-3xl animate-blob animation-delay-4000" />
        {/* top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-12 pb-8">

        {/* ── Logo / Header ── */}
        <div className="flex items-center justify-center gap-6 mb-10 animate-slide-down">
          <Image src="/sppu-logo.png" alt="SPPU Logo" width={68} height={68}
            className="object-contain mix-blend-multiply hover:scale-110 transition-transform duration-300" />
          <div className="text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-800 leading-tight">
              DOT Certificate{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-emerald-500">
                Platform
              </span>
            </h1>
            <p className="mt-1 text-sm md:text-base font-semibold text-teal-700">Department of Technology</p>
            <p className="text-xs md:text-sm text-gray-500">Savitribai Phule Pune University</p>
          </div>
          <Image src="/dot-logo.png" alt="DOT Logo" width={68} height={68}
            className="object-contain mix-blend-multiply hover:scale-110 transition-transform duration-300" />
        </div>

        {/* ── Hero card ── */}
        <div className="relative mb-10 animate-slide-up">
          {/* outer glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 rounded-3xl blur-sm opacity-40" />
          <div className="relative bg-gradient-to-br from-teal-600 to-emerald-600 rounded-3xl px-8 py-14 md:py-16 text-center text-white shadow-2xl">

            {/* floating badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 border border-white/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping-slow inline-block" />
              Official Digital Certificates
            </div>

            {/* shield icon */}
            <div className="flex justify-center mb-5">
              <div className="bg-white/20 border-2 border-white/30 p-4 rounded-2xl">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            </div>

            <h2 className="text-2xl md:text-4xl font-bold mb-3 text-white">Secure Digital Certificates</h2>
            <p className="text-white/85 text-sm md:text-base max-w-lg mx-auto mb-8 leading-relaxed">
              Official certificates for DOT events, competitions &amp; achievements.<br />
              Verify authenticity instantly with our secure platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/verify"
                className="inline-flex items-center justify-center gap-2 bg-white text-teal-700 font-bold px-7 py-3 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 text-sm md:text-base">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Verify Certificate
              </Link>
              <Link href="/login"
                className="inline-flex items-center justify-center gap-2 bg-white/15 border-2 border-white/50 text-white font-bold px-7 py-3 rounded-xl hover:bg-white/25 hover:-translate-y-0.5 transition-all duration-200 text-sm md:text-base">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Admin Login
              </Link>
            </div>
          </div>
        </div>

        {/* ── Feature cards ── */}
        <div className="grid md:grid-cols-3 gap-5 mb-10">
          {[
            {
              delay: 'animation-delay-200',
              grad: 'from-teal-500 to-emerald-500',
              light: 'bg-teal-50',
              ring: 'ring-teal-100',
              iconPath: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
              title: '100% Secure',
              desc: 'Blockchain-inspired security with unique credential IDs and tamper-proof verification.',
            },
            {
              delay: 'animation-delay-400',
              grad: 'from-emerald-500 to-cyan-500',
              light: 'bg-emerald-50',
              ring: 'ring-emerald-100',
              iconPath: 'M13 10V3L4 14h7v7l9-11h-7z',
              title: 'Instant Verification',
              desc: 'Verify any certificate in seconds using credential ID or QR code scanning.',
            },
            {
              delay: 'animation-delay-600',
              grad: 'from-cyan-500 to-blue-500',
              light: 'bg-cyan-50',
              ring: 'ring-cyan-100',
              iconPath: 'M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z',
              title: 'Easy Sharing',
              desc: 'Share certificates on LinkedIn with one click and showcase your achievements.',
            },
          ].map((f) => (
            <div key={f.title}
              className={`group bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-slide-up ${f.delay}`}>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.grad} flex items-center justify-center mb-4 shadow-md ring-4 ${f.ring} group-hover:scale-110 transition-transform duration-300`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={f.iconPath} />
                </svg>
              </div>
              <h3 className="text-base font-bold text-gray-800 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* ── How It Works ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-10 animate-slide-up animation-delay-800">
          <div className="text-center mb-8">
            <span className="inline-block bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">Process</span>
            <h3 className="text-xl font-bold text-gray-800">How It Works</h3>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { num: '1', grad: 'from-teal-500 to-emerald-500', ring: 'ring-teal-100', title: 'Receive Certificate', desc: 'Get your digital certificate via email after event completion', delay: '' },
              { num: '2', grad: 'from-blue-500 to-indigo-500', ring: 'ring-blue-100', title: 'Find Credential ID', desc: 'Locate the unique credential ID on your certificate', delay: 'animation-delay-200' },
              { num: '3', grad: 'from-purple-500 to-pink-500', ring: 'ring-purple-100', title: 'Verify Online', desc: 'Enter credential ID on our platform to verify authenticity', delay: 'animation-delay-400' },
              { num: '4', grad: 'from-orange-500 to-amber-500', ring: 'ring-orange-100', title: 'Share & Download', desc: 'Download PDF or share directly to LinkedIn profile', delay: 'animation-delay-600' },
            ].map((step) => (
              <div key={step.num} className={`text-center group animate-slide-up ${step.delay}`}>
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${step.grad} text-white flex items-center justify-center mx-auto mb-3 font-bold text-lg shadow-md ring-4 ${step.ring} group-hover:scale-110 transition-transform duration-300`}>
                  {step.num}
                </div>
                <h4 className="font-semibold text-gray-800 mb-1 text-sm">{step.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid md:grid-cols-3 gap-5 mb-10">
          {[
            { value: '100%', label: 'Secure & Verified', grad: 'from-teal-500 to-emerald-500', border: 'border-teal-100', iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', delay: '' },
            { value: '24/7', label: 'Always Available', grad: 'from-blue-500 to-cyan-500', border: 'border-blue-100', iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', delay: 'animation-delay-200' },
            { value: 'Instant', label: 'Verification', grad: 'from-purple-500 to-pink-500', border: 'border-purple-100', iconPath: 'M13 10V3L4 14h7v7l9-11h-7z', delay: 'animation-delay-400' },
          ].map((s) => (
            <div key={s.label}
              className={`group bg-white border ${s.border} rounded-2xl p-6 text-center shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-fade-in ${s.delay} overflow-hidden relative`}>
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${s.grad}`} />
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.iconPath} />
                </svg>
              </div>
              <div className={`text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r ${s.grad} mb-1`}>{s.value}</div>
              <div className="text-xs text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── CTA ── */}
        <div className="relative mb-4 animate-fade-in animation-delay-1000">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-400 to-emerald-400 rounded-2xl blur-sm opacity-40" />
          <div className="relative bg-gradient-to-r from-teal-600 to-emerald-600 rounded-2xl px-8 py-10 text-center text-white shadow-xl">
            <h3 className="text-xl md:text-2xl font-bold mb-2">Ready to Verify?</h3>
            <p className="text-white/80 mb-6 text-sm">Enter your credential ID to verify your certificate instantly</p>
            <Link href="/verify"
              className="inline-flex items-center gap-2 bg-white text-teal-700 font-bold px-7 py-3 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Verify Now
            </Link>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="relative z-10 mt-12">
        <svg viewBox="0 0 1440 50" preserveAspectRatio="none" className="w-full h-10 block" style={{ fill: '#0f766e' }}>
          <path d="M0,25 C480,50 960,0 1440,25 L1440,50 L0,50 Z" />
        </svg>
        <div className="bg-teal-800">
          <div className="max-w-5xl mx-auto px-4 py-8 text-center">
            <div className="flex items-center justify-center gap-4 mb-3">
              <Image src="/sppu-logo.png" alt="SPPU" width={32} height={32} className="object-contain mix-blend-multiply opacity-80" />
              <Image src="/dot-logo.png" alt="DOT" width={32} height={32} className="object-contain mix-blend-multiply opacity-80" />
            </div>
            <p className="text-white font-semibold text-sm">Department of Technology</p>
            <p className="text-teal-300 text-xs mt-0.5">Savitribai Phule Pune University, Pune</p>
            <div className="mt-4 pt-4 border-t border-white/10">
              <p className="text-teal-400 text-xs">© 2026 DOT Certificate Platform. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
