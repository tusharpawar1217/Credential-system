import { useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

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
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden flex flex-col">
      {/* Ambient Radial Spotlight */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[520px]"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(0, 153, 255, 0.2), transparent 75%)',
          }}
        />
        <div className="absolute inset-0 framer-grid-bg opacity-30 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_20%,#000_25%,transparent_80%)]" />
      </div>

      <Navbar variant="public" activeRoute="verify" />

      <main className="relative z-10 flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-16 sm:py-20">
        {/* Main Verification Card */}
        <div className="card-glass p-8 sm:p-12 mb-8 animate-slide-up relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-[#0099FF]/60 to-transparent" />

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-none bg-[#0099FF]/15 border border-[#0099FF]/30 mb-5 animate-pulse-glow">
              <svg className="w-7 h-7 text-[#0099FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white mb-3">
              Verify Certificate
            </h1>
            <p className="text-sm sm:text-base text-white/60">
              Enter the credential ID to confirm institutional authenticity
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-2.5 text-center">
                Credential ID
              </label>
              <input
                type="text"
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value.toUpperCase())}
                placeholder="DOT-SPPU-XXXXXXXX"
                className="input-field text-center text-lg sm:text-xl font-mono tracking-wider py-4"
                required
              />
              <p className="text-xs text-white/45 mt-3 text-center flex items-center justify-center gap-1.5">
                <svg className="w-4 h-4 text-[#0099FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Format: DOT-SPPU-XXXXXXXX
              </p>
            </div>

            <button
              type="submit"
              className="btn-framer-blue w-full py-4 text-sm sm:text-base"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Verify Certificate
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/[0.08] text-center">
            <p className="text-[11px] uppercase tracking-widest text-white/40 mb-1.5">Issued By</p>
            <p className="text-sm font-semibold text-white">Department of Technology</p>
            <p className="text-xs text-white/50">Savitribai Phule Pune University</p>
          </div>
        </div>

        {/* How to Verify Section */}
        <div className="bento-card p-7 sm:p-8 mb-8 animate-slide-up animation-delay-200">
          <h2 className="font-display text-lg font-semibold text-white mb-5 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#0099FF]" />
            How to Verify
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                num: '01',
                title: 'Find Credential ID',
                desc: 'Printed on your certificate in the format DOT-SPPU-XXXXXXXX.',
                color: 'text-[#0099FF]',
              },
              {
                num: '02',
                title: 'Enter Credential ID',
                desc: 'Type or paste the credential ID in the verification field above.',
                color: 'text-violet-400',
              },
              {
                num: '03',
                title: 'View Results',
                desc: 'Inspect verified details and download the original signed PDF.',
                color: 'text-emerald-400',
              },
              {
                num: '04',
                title: 'Scan QR Code',
                desc: 'Alternatively, scan the QR code on the certificate to verify instantly.',
                color: 'text-cyan-400',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="p-4 rounded-none bg-white/[0.03] border border-white/[0.07] hover:border-white/[0.15] transition-colors"
              >
                <span className={`font-mono text-xs font-semibold ${step.color}`}>
                  {step.num}
                </span>
                <h3 className="font-semibold text-white text-sm mt-1.5 mb-1">{step.title}</h3>
                <p className="text-xs text-white/55 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid sm:grid-cols-3 gap-4 animate-fade-in animation-delay-400">
          {[
            { title: 'Instant Verification', sub: 'Results in milliseconds', accent: 'text-emerald-400' },
            { title: '100% Secure', sub: 'Tamper-proof records', accent: 'text-[#0099FF]' },
            { title: 'Always Available', sub: '24/7 public access', accent: 'text-violet-400' },
          ].map((item) => (
            <div key={item.title} className="bento-card p-5 text-center">
              <div className={`text-xs font-mono uppercase tracking-wider mb-1.5 ${item.accent}`}>
                ● Active
              </div>
              <h4 className="font-semibold text-white text-sm mb-0.5">{item.title}</h4>
              <p className="text-xs text-white/50">{item.sub}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
