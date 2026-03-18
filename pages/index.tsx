import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f0fdf9] relative overflow-hidden font-sans">

      {/* ── Layered animated background ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* large blobs */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-teal-300 to-emerald-200 opacity-25 blur-3xl animate-blob" />
        <div className="absolute top-1/3 -right-40 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-cyan-300 to-teal-200 opacity-20 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/3 w-[380px] h-[380px] rounded-full bg-gradient-to-br from-emerald-300 to-green-200 opacity-20 blur-3xl animate-blob animation-delay-4000" />
        {/* grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(#0d9488 1px,transparent 1px),linear-gradient(90deg,#0d9488 1px,transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* top gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 animate-gradient-shift" />
      </div>

      {/* ══════════════════════════════════════
          HEADER / HERO
      ══════════════════════════════════════ */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-14 pb-6">

        {/* Logo row */}
        <div className="flex items-center justify-center gap-6 mb-10 animate-slide-down">
          <div className="relative group">
            <div className="absolute inset-0 rounded-full bg-teal-400 opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500" />
            <Image
              src="/sppu-logo.png"
              alt="SPPU Logo"
              width={72}
              height={72}
              className="object-contain mix-blend-multiply drop-shadow-md group-hover:scale-110 transition-transform duration-300"
            />
          </div>

          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-600 animate-gradient-shift leading-tight">
              DOT Certificate Platform
            </h1>
            <p className="mt-1 text-base md:text-lg font-semibold text-teal-700">Department of Technology</p>
            <p className="text-sm text-gray-500">Savitribai Phule Pune University</p>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 rounded-full bg-emerald-400 opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500" />
            <Image
              src="/dot-logo.png"
              alt="DOT Logo"
              width={72}
              height={72}
              className="object-contain mix-blend-multiply drop-shadow-md group-hover:scale-110 transition-transform duration-300"
            />
          </div>
        </div>

        {/* ── Hero card ── */}
        <div className="relative rounded-3xl overflow-hidden mb-10 animate-slide-up">
          {/* card bg */}
          <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 animate-gradient-shift" />
          {/* decorative rings */}
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full border-[40px] border-white/10 animate-spin-slow" />
          <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full border-[30px] border-white/10 animate-counter-spin" />
          {/* shimmer sweep */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer" style={{ animationDuration: '3s' }} />
          </div>

          <div className="relative z-10 px-8 py-14 md:py-16 text-center text-white">
            {/* badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping-slow" />
              Official Digital Certificates
            </div>

            {/* icon */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-white/20 animate-ping-slow" />
                <div className="relative bg-white/20 backdrop-blur-sm border border-white/30 p-5 rounded-full">
                  <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
              </div>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold mb-3">Secure Digital Certificates</h2>
            <p className="text-white/80 text-base md:text-lg max-w-xl mx-auto mb-8">
              Official certificates for DOT events, competitions &amp; achievements — verify authenticity instantly.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/verify"
                className="relative overflow-hidden shimmer-btn group inline-flex items-center justify-center gap-2 bg-white text-teal-700 font-bold px-8 py-3.5 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Verify Certificate
              </Link>
              <Link
                href="/login"
                className="group inline-flex items-center justify-center gap-2 bg-white/15 backdrop-blur-sm border-2 border-white/40 text-white font-bold px-8 py-3.5 rounded-2xl hover:bg-white/25 hover:-translate-y-1 transition-all duration-300"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              iconBg: 'from-teal-500 to-emerald-500',
              ringColor: 'ring-teal-200',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              ),
              title: '100% Secure',
              desc: 'Blockchain-inspired security with unique credential IDs and tamper-proof verification.',
              accent: 'teal',
            },
            {
              delay: 'animation-delay-400',
              iconBg: 'from-emerald-500 to-cyan-500',
              ringColor: 'ring-emerald-200',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z" />
              ),
              title: 'Instant Verification',
              desc: 'Verify any certificate in seconds using credential ID or QR code scanning.',
              accent: 'emerald',
            },
            {
              delay: 'animation-delay-600',
              iconBg: 'from-cyan-500 to-blue-500',
              ringColor: 'ring-cyan-200',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              ),
              title: 'Easy Sharing',
              desc: 'Share certificates on LinkedIn with one click and showcase your achievements.',
              accent: 'cyan',
            },
          ].map((f) => (
            <div
              key={f.title}
              className={`group relative bg-white rounded-2xl p-6 border border-gray-100 shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 animate-slide-up ${f.delay} overflow-hidden`}
            >
              {/* hover glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
              {/* top accent line */}
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${f.iconBg} scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left`} />

              <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${f.iconBg} flex items-center justify-center mb-4 shadow-lg ring-4 ${f.ringColor} group-hover:scale-110 transition-transform duration-300`}>
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {f.icon}
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1.5 relative">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed relative">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* ── How It Works ── */}
        <div className="relative bg-white rounded-3xl border border-gray-100 shadow-lg p-8 mb-10 animate-slide-up animation-delay-800 overflow-hidden">
          {/* bg decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-teal-50 to-transparent rounded-3xl" />

          <div className="relative">
            <div className="text-center mb-8">
              <span className="inline-block bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">Process</span>
              <h3 className="text-2xl font-bold text-gray-800">How It Works</h3>
            </div>

            <div className="grid md:grid-cols-4 gap-6 relative">
              {/* connector line */}
              <div className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-teal-400 via-emerald-400 via-purple-400 to-orange-400 opacity-30" />

              {[
                { num: '1', grad: 'from-teal-500 to-emerald-500', ring: 'ring-teal-200', title: 'Receive Certificate', desc: 'Get your digital certificate via email after event completion', delay: '' },
                { num: '2', grad: 'from-blue-500 to-indigo-500', ring: 'ring-blue-200', title: 'Find Credential ID', desc: 'Locate the unique credential ID on your certificate', delay: 'animation-delay-200' },
                { num: '3', grad: 'from-purple-500 to-pink-500', ring: 'ring-purple-200', title: 'Verify Online', desc: 'Enter credential ID on our platform to verify authenticity', delay: 'animation-delay-400' },
                { num: '4', grad: 'from-orange-500 to-yellow-500', ring: 'ring-orange-200', title: 'Share & Download', desc: 'Download PDF or share directly to LinkedIn profile', delay: 'animation-delay-600' },
              ].map((step) => (
                <div key={step.num} className={`text-center group animate-slide-up ${step.delay}`}>
                  <div className={`relative w-14 h-14 rounded-full bg-gradient-to-br ${step.grad} text-white flex items-center justify-center mx-auto mb-4 font-bold text-xl shadow-lg ring-4 ${step.ring} group-hover:scale-110 transition-transform duration-300`}>
                    {step.num}
                    <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${step.grad} opacity-0 group-hover:opacity-40 blur-md transition-opacity duration-300`} />
                  </div>
                  <h4 className="font-semibold text-gray-800 mb-1 text-sm">{step.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid md:grid-cols-3 gap-5 mb-10 animate-fade-in animation-delay-1000">
          {[
            {
              value: '100%',
              label: 'Secure & Verified',
              grad: 'from-teal-500 to-emerald-500',
              bg: 'from-teal-50 to-emerald-50',
              border: 'border-teal-100',
              iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
              delay: '',
            },
            {
              value: '24/7',
              label: 'Always Available',
              grad: 'from-blue-500 to-cyan-500',
              bg: 'from-blue-50 to-cyan-50',
              border: 'border-blue-100',
              iconPath: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
              delay: 'animation-delay-200',
            },
            {
              value: 'Instant',
              label: 'Verification',
              grad: 'from-purple-500 to-pink-500',
              bg: 'from-purple-50 to-pink-50',
              border: 'border-purple-100',
              iconPath: 'M13 10V3L4 14h7v7l9-11h-7z',
              delay: 'animation-delay-400',
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`group relative bg-gradient-to-br ${s.bg} border ${s.border} rounded-2xl p-6 text-center shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden animate-slide-up ${s.delay}`}
            >
              {/* glow on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${s.grad} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl`} />
              {/* top accent */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${s.grad} rounded-t-2xl`} />

              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${s.grad} flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={s.iconPath} />
                </svg>
              </div>
              <div className={`text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r ${s.grad} mb-1 animate-number-pop ${s.delay}`}>
                {s.value}
              </div>
              <div className="text-sm text-gray-500 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── CTA banner ── */}
        <div className="relative rounded-3xl overflow-hidden animate-fade-in animation-delay-1200">
          <div className="absolute inset-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 animate-gradient-shift" />
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full border-[24px] border-white/10 animate-spin-slow" />
            <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full border-[18px] border-white/10 animate-counter-spin" />
          </div>
          <div className="relative z-10 px-8 py-10 text-center text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-2">Ready to Verify?</h3>
            <p className="text-white/75 mb-6 text-sm md:text-base">Enter your credential ID to verify your certificate instantly</p>
            <Link
              href="/verify"
              className="relative overflow-hidden shimmer-btn inline-flex items-center gap-2 bg-white text-teal-700 font-bold px-8 py-3.5 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Verify Now
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer className="relative z-10 mt-16">
        {/* wave divider */}
        <div className="w-full overflow-hidden leading-none">
          <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-12 fill-teal-600">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" />
          </svg>
        </div>

        <div className="bg-gradient-to-r from-teal-700 via-emerald-700 to-teal-700 animate-gradient-shift">
          <div className="max-w-6xl mx-auto px-4 py-8 text-center">
            {/* logos */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <Image src="/sppu-logo.png" alt="SPPU" width={36} height={36} className="object-contain mix-blend-multiply opacity-90" />
              <Image src="/dot-logo.png"  alt="DOT"  width={36} height={36} className="object-contain mix-blend-multiply opacity-90" />
            </div>
            <p className="text-white font-semibold text-sm">Department of Technology</p>
            <p className="text-teal-200 text-xs mt-0.5">Savitribai Phule Pune University, Pune</p>
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-teal-300 text-xs">© 2026 DOT Certificate Platform. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
