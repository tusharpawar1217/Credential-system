import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

type CanvasTab = 'verify' | 'qr' | 'linkedin';

interface PlatformStats {
  institutions: number;
  certificates: number;
  verifications: number;
}

export default function Home() {
  const [quickId, setQuickId] = useState('');
  const [activeCanvasTab, setActiveCanvasTab] = useState<CanvasTab>('verify');
  const [stats, setStats] = useState<PlatformStats>({ institutions: 0, certificates: 0, verifications: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const router = useRouter();

  // Fetch platform statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('Fetching platform stats...');
        const response = await fetch('/api/platform-stats');
        console.log('Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Stats data received:', data);
          if (data.stats) {
            setStats(data.stats);
          }
        } else {
          console.error('Failed to fetch stats:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleQuickVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickId.trim()) {
      router.push(`/verify/${quickId.trim().toUpperCase()}`);
    } else {
      router.push('/verify');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden">
      {/* Ambient Framer Radial Spotlights & Grid */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[620px]"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(0, 153, 255, 0.22), rgba(129, 140, 248, 0.08) 45%, transparent 75%)',
          }}
        />
        <div className="absolute inset-0 framer-grid-bg opacity-35 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_15%,#000_25%,transparent_80%)]" />
      </div>

      {/* Floating Framer Glass Navbar */}
      <Navbar variant="public" activeRoute="home" />

      <main className="relative z-10">
        {/* ── Hero Section ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 text-center">
          {/* Announcement Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-none bg-white/[0.05] border border-white/[0.1] backdrop-blur-md text-xs font-medium text-white/80 mb-8 animate-slide-down">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping-slow absolute inline-flex h-full w-full rounded-none bg-[#0099FF] opacity-75" />
              <span className="relative inline-flex rounded-none h-2 w-2 bg-[#0099FF]" />
            </span>
            <span>Multi-Tenant Certificate Platform · Trusted by Institutions Worldwide</span>
          </div>

          {/* Tightly-Tracked Display Headline */}
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-[-0.04em] leading-[0.95] text-white max-w-4xl mx-auto mb-6 animate-slide-up">
            Digital credentials,{' '}
            <span className="gradient-text">built to verify</span>{' '}
            <span className="gradient-text-blue">instantly.</span>
          </h1>

          <p className="text-base sm:text-lg text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up animation-delay-200">
            Professional certificate issuance and verification platform for educational institutions.
            Tamper-proof credentials, embedded QR codes, bulk automation, and instant verification.
          </p>

          {/* Hero Action Row + Quick ID Lookup */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-8 animate-slide-up animation-delay-400">
            <Link href="/verify" className="btn-primary w-full sm:w-auto px-7 py-3.5 text-sm">
              Verify Certificate
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </Link>
            <Link href="/signup" className="btn-primary w-full sm:w-auto px-7 py-3.5 text-sm bg-green-500 hover:bg-green-600">
              Register Institution
              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </Link>
            <Link href="/login" className="btn-secondary w-full sm:w-auto px-7 py-3.5 text-sm">
              Admin Login
              <svg className="w-4 h-4 ml-2 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>

          {/* Inline Credential Lookup Pill */}
          <form
            onSubmit={handleQuickVerify}
            className="max-w-md mx-auto mb-16 animate-slide-up animation-delay-600"
          >
            <div className="flex items-center p-1.5 rounded-none bg-white/[0.04] border border-white/[0.1] focus-within:border-[#0099FF]/60 focus-within:bg-white/[0.06] transition-all shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
              <svg className="w-4 h-4 text-white/35 ml-3.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={quickId}
                onChange={(e) => setQuickId(e.target.value.toUpperCase())}
                placeholder="Enter Credential ID to verify"
                className="flex-1 bg-transparent text-xs sm:text-sm font-mono text-white placeholder-white/35 focus:outline-none px-1"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-none bg-[#0099FF] hover:bg-[#1aa3ff] text-white text-xs font-semibold transition-colors flex-shrink-0"
              >
                Lookup
              </button>
            </div>
          </form>

          {/* ── Platform Statistics ── */}
          <div className="max-w-4xl mx-auto mb-16 animate-slide-up animation-delay-700">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Institutions Count */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-none blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative p-6 rounded-none bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.15] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-none bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <span className="text-xs uppercase tracking-wider text-white/40 font-semibold">Institutions</span>
                  </div>
                  {statsLoading ? (
                    <div className="h-10 flex items-center">
                      <div className="animate-pulse h-8 w-16 bg-white/10 rounded" />
                    </div>
                  ) : (
                    <p className="text-4xl font-bold text-white mb-1">
                      {stats.institutions.toLocaleString()}
                    </p>
                  )}
                  <p className="text-xs text-white/50">Active partners</p>
                </div>
              </div>

              {/* Certificates Count */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-none blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative p-6 rounded-none bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.15] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-none bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <span className="text-xs uppercase tracking-wider text-white/40 font-semibold">Certificates</span>
                  </div>
                  {statsLoading ? (
                    <div className="h-10 flex items-center">
                      <div className="animate-pulse h-8 w-20 bg-white/10 rounded" />
                    </div>
                  ) : (
                    <p className="text-4xl font-bold text-white mb-1">
                      {stats.certificates.toLocaleString()}
                    </p>
                  )}
                  <p className="text-xs text-white/50">Total distributed</p>
                </div>
              </div>

              {/* Verifications Count */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-none blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative p-6 rounded-none bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.15] transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-none bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span className="text-xs uppercase tracking-wider text-white/40 font-semibold">Verifications</span>
                  </div>
                  {statsLoading ? (
                    <div className="h-10 flex items-center">
                      <div className="animate-pulse h-8 w-20 bg-white/10 rounded" />
                    </div>
                  ) : (
                    <p className="text-4xl font-bold text-white mb-1">
                      {stats.verifications.toLocaleString()}
                    </p>
                  )}
                  <p className="text-xs text-white/50">Successful checks</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Signature Framer Interactive Canvas Showcase ── */}
          <div className="relative max-w-5xl mx-auto animate-slide-up animation-delay-800">
            {/* Ambient Blue Glow Under Canvas */}
            <div
              className="absolute -inset-6 rounded-none pointer-events-none opacity-60 blur-3xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0, 153, 255, 0.25), rgba(139, 92, 246, 0.12) 55%, transparent 75%)',
              }}
            />

            <div className="relative rounded-none border border-white/[0.12] bg-[#0A0A0C]/90 backdrop-blur-2xl overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.9)]">
              {/* Framer Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="text-[11px] font-mono text-white/40 hidden sm:inline">
                    certificate-platform / credential-canvas
                  </span>
                </div>

                {/* Interactive Canvas Mode Switcher */}
                <div className="flex items-center gap-1 bg-black/60 border border-white/[0.08] rounded-none p-1">
                  {[
                    { id: 'verify', label: 'Live Verification' },
                    { id: 'qr', label: 'QR & PDF Engine' },
                    { id: 'linkedin', label: 'LinkedIn Export' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCanvasTab(tab.id as CanvasTab)}
                      className={`px-3 py-1 rounded-none text-[11px] font-medium transition-all ${
                        activeCanvasTab === tab.id
                          ? 'bg-[#0099FF] text-white shadow-[0_0_16px_rgba(0,153,255,0.4)]'
                          : 'text-white/55 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-white/40">
                  <span className="px-2 py-0.5 rounded bg-white/[0.05] border border-white/[0.08]">100%</span>
                  <span className="text-emerald-400">● Live</span>
                </div>
              </div>

              {/* Canvas Artboard */}
              <div className="p-6 sm:p-10 framer-dots-bg relative">
                <div className="grid lg:grid-cols-12 gap-6 items-center text-left">
                  {/* Left: Simulated Selected Framer Artboard Card */}
                  <div className="lg:col-span-7 relative">
                    {/* Framer Selection Outline & Corner Handles */}
                    <div className="relative rounded-none border border-[#0099FF]/60 bg-[#0D0E12] p-6 sm:p-8 shadow-[0_0_50px_rgba(0,153,255,0.12)]">
                      {/* Dimension Tag */}
                      <div className="absolute -top-3 left-4 px-2.5 py-0.5 rounded-none bg-[#0099FF] text-[10px] font-mono font-semibold text-white shadow">
                        Credential Frame · Verified
                      </div>
                      {/* Corner Handles */}
                      <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#0099FF] rounded-none" />
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#0099FF] rounded-none" />
                      <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#0099FF] rounded-none" />
                      <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#0099FF] rounded-none" />

                      <div className="flex items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-none bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                            U
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-white">Your Institution</p>
                            <p className="text-[11px] text-white/50">Custom Branding Enabled</p>
                          </div>
                        </div>

                        <span className="badge badge-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Authentic
                        </span>
                      </div>

                      {activeCanvasTab === 'verify' && (
                        <div className="space-y-4">
                          <div>
                            <p className="text-[11px] uppercase tracking-widest text-white/40 mb-1">
                              Certificate of Excellence
                            </p>
                            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                              Annual Innovation Summit
                            </h3>
                          </div>
                          <div className="grid grid-cols-2 gap-3 pt-2">
                            <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                              <p className="text-[10px] text-white/45 uppercase">Recipient</p>
                              <p className="text-sm font-semibold text-white mt-0.5">John Doe</p>
                            </div>
                            <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                              <p className="text-[10px] text-white/45 uppercase">Achievement</p>
                              <p className="text-sm font-semibold text-[#38BDF8] mt-0.5">First Prize · Technical</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-3 border-t border-white/[0.07] text-xs">
                            <span className="font-mono text-white/70">CERT-2024-94A2F1C0</span>
                            <span className="text-white/45">Issued via Platform</span>
                          </div>
                        </div>
                      )}

                      {activeCanvasTab === 'qr' && (
                        <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                          <div className="w-28 h-28 rounded-none bg-white p-2.5 flex-shrink-0 flex items-center justify-center shadow-lg">
                            <div className="w-full h-full grid grid-cols-5 gap-1">
                              {Array.from({ length: 25 }).map((_, i) => (
                                <div
                                  key={i}
                                  className={`rounded-none ${
                                    [0, 1, 2, 4, 5, 10, 12, 14, 16, 18, 20, 21, 22, 24, 6, 8].includes(i)
                                      ? 'bg-black'
                                      : 'bg-black/15'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <span className="badge badge-info">pdf-lib + QRCode Engine</span>
                            <h4 className="font-display text-lg font-semibold text-white">
                              Embedded QR Verification URL
                            </h4>
                            <p className="text-xs text-white/55 leading-relaxed">
                              Every PDF is stamped dynamically with a scannable QR code linked to verification URL
                            </p>
                          </div>
                        </div>
                      )}

                      {activeCanvasTab === 'linkedin' && (
                        <div className="space-y-4 py-1">
                          <div className="flex items-center gap-3 p-3.5 rounded-none bg-[#0A66C2]/15 border border-[#0A66C2]/40">
                            <div className="w-9 h-9 rounded-none bg-[#0A66C2] flex items-center justify-center text-white font-bold text-sm">
                              in
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">
                                Add to LinkedIn Licenses &amp; Certifications
                              </p>
                              <p className="text-xs text-white/60">
                                Auto-fills Organization, Issue Date, Credential ID &amp; Verification URL
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                              <span className="text-white/40 block">Issuing Organization</span>
                              <span className="text-white font-medium">Your Institution Name</span>
                            </div>
                            <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                              <span className="text-white/40 block">Credential ID</span>
                              <span className="font-mono text-[#38BDF8]">CERT-2024-94A2F1C0</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Inspector Properties Panel */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="rounded-none bg-black/70 border border-white/[0.08] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-white/45">
                          Inspector
                        </span>
                        <span className="text-[11px] font-mono text-[#0099FF]">TLS + MongoDB</span>
                      </div>

                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                          <span className="text-white/50">Verification Latency</span>
                          <span className="font-mono text-white font-medium">&lt; 120 ms</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                          <span className="text-white/50">Credential Format</span>
                          <span className="font-mono text-white font-medium">Custom Format</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-white/[0.06]">
                          <span className="text-white/50">Storage Layer</span>
                          <span className="font-mono text-white font-medium">Supabase + Signed PDF</span>
                        </div>
                        <div className="flex items-center justify-between py-1">
                          <span className="text-white/50">Bulk Issuance</span>
                          <span className="font-mono text-emerald-400 font-medium">CSV / XLSX Ready</span>
                        </div>
                      </div>

                      <Link
                        href="/verify"
                        className="w-full btn-framer-blue py-2.5 text-xs"
                      >
                        Open Live Verification Portal
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Minimal Monochrome Marquee Strip ── */}
        <section className="border-y border-white/[0.07] bg-white/[0.015] py-5 overflow-hidden">
          <div className="flex w-max animate-marquee items-center gap-12 whitespace-nowrap text-xs font-medium uppercase tracking-[0.2em] text-white/40">
            {[
              'Multi-Tenant Platform',
              'Custom Institutional Branding',
              'Cryptographic Credential IDs',
              'Instant QR Verification',
              'Bulk CSV & XLSX Issuance',
              'LinkedIn Integration',
              'Multi-Tenant Platform',
              'Custom Institutional Branding',
              'Cryptographic Credential IDs',
              'Instant QR Verification',
              'Bulk CSV & XLSX Issuance',
              'LinkedIn Integration',
            ].map((item, idx) => (
              <span key={idx} className="flex items-center gap-12">
                <span>{item}</span>
                <span className="w-1 h-1 rounded-full bg-white/25" />
              </span>
            ))}
          </div>
        </section>

        {/* ── Bento Grid Feature Section ── */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="badge badge-info mb-4">Platform Architecture</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white mb-4">
              Everything you need to issue and verify at scale.
            </h2>
            <p className="text-sm sm:text-base text-white/55">
              Designed for speed, institutional trust, and zero-friction verification across every event.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Bento Card 1 (Wide 7 cols) */}
            <div className="md:col-span-7 bento-card p-7 sm:p-8 group">
              <div
                className="absolute -right-16 -top-16 w-64 h-64 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-3xl"
                style={{ background: 'rgba(0, 153, 255, 0.16)' }}
              />
              <div className="flex items-center justify-between mb-6">
                <div className="w-11 h-11 rounded-none bg-[#0099FF]/15 border border-[#0099FF]/30 flex items-center justify-center text-[#0099FF]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-[11px] font-mono text-white/40">01 / VERIFY</span>
              </div>

              <h3 className="font-display text-2xl font-semibold tracking-tight text-white mb-2">
                Instant Verification
              </h3>
              <p className="text-sm text-white/55 leading-relaxed max-w-md mb-6">
                Verify any certificate in seconds using its unique credential ID or by scanning the embedded QR code directly on the PDF.
              </p>

              {/* Mini Terminal UI */}
              <div className="rounded-none bg-black border border-white/[0.08] p-4 font-mono text-xs space-y-2">
                <div className="flex items-center justify-between text-white/50">
                  <span>GET /verify/DOT-SPPU-4F8B21A9</span>
                  <span className="text-emerald-400">200 OK</span>
                </div>
                <div className="h-px bg-white/[0.06]" />
                <div className="flex items-center justify-between text-white/80">
                  <span>Status: Authentic · SPPU DOT</span>
                  <span className="px-2 py-0.5 rounded-none bg-emerald-500/15 text-emerald-400 text-[10px]">
                    Verified ✓
                  </span>
                </div>
              </div>
            </div>

            {/* Bento Card 2 (5 cols) */}
            <div className="md:col-span-5 bento-card p-7 sm:p-8 group">
              <div
                className="absolute -right-12 -bottom-12 w-56 h-56 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-3xl"
                style={{ background: 'rgba(16, 185, 129, 0.14)' }}
              />
              <div className="flex items-center justify-between mb-6">
                <div className="w-11 h-11 rounded-none bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="text-[11px] font-mono text-white/40">02 / SECURITY</span>
              </div>

              <h3 className="font-display text-2xl font-semibold tracking-tight text-white mb-2">
                100% Tamper-Proof
              </h3>
              <p className="text-sm text-white/55 leading-relaxed mb-6">
                Every record is backed by unique cryptographic credential IDs, verifiable issuer records, and immutable database validation.
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                  <span className="text-white/40 block text-[10px]">Collision Rate</span>
                  <span className="font-mono text-white font-semibold">0.00%</span>
                </div>
                <div className="p-3 rounded-none bg-white/[0.03] border border-white/[0.07]">
                  <span className="text-white/40 block text-[10px]">Audit Integrity</span>
                  <span className="font-mono text-emerald-400 font-semibold">Enforced</span>
                </div>
              </div>
            </div>

            {/* Bento Card 3 (4 cols) */}
            <div className="md:col-span-4 bento-card p-7 group">
              <div className="w-10 h-10 rounded-none bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Easy LinkedIn Sharing
              </h3>
              <p className="text-sm text-white/55 leading-relaxed">
                Publish credentials directly to your LinkedIn profile with one click, complete with SPPU issuer metadata.
              </p>
            </div>

            {/* Bento Card 4 (4 cols) */}
            <div className="md:col-span-4 bento-card p-7 group">
              <div className="w-10 h-10 rounded-none bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Bulk CSV &amp; ZIP Engine
              </h3>
              <p className="text-sm text-white/55 leading-relaxed">
                Admins can generate, email, and archive hundreds of participant or organizer certificates in a single batch.
              </p>
            </div>

            {/* Bento Card 5 (4 cols) */}
            <div className="md:col-span-4 bento-card p-7 group">
              <div className="w-10 h-10 rounded-none bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-5">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-display text-lg font-semibold text-white mb-2">
                Real-Time Analytics
              </h3>
              <p className="text-sm text-white/55 leading-relaxed">
                Track issued credentials across Technical, Cultural, Sports, and Marketing events with live charts.
              </p>
            </div>
          </div>
        </section>

        {/* ── How It Works (4-Step Framer Workflow Grid) ── */}
        <section id="workflow" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-white/[0.08]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <span className="badge badge-info mb-3">Workflow</span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
                How verification works.
              </h2>
            </div>
            <p className="text-sm text-white/55 max-w-sm">
              From event issuance to public employer verification in four effortless steps.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: '01',
                title: 'Receive Certificate',
                desc: 'Get your official PDF certificate directly via email after event completion.',
                accent: 'text-[#0099FF]',
              },
              {
                num: '02',
                title: 'Locate Credential ID',
                desc: 'Find the unique DOT-SPPU-XXXXXXXX ID or QR code printed on the certificate.',
                accent: 'text-violet-400',
              },
              {
                num: '03',
                title: 'Verify Online',
                desc: 'Enter the ID or scan the QR code to confirm authenticity in real time.',
                accent: 'text-emerald-400',
              },
              {
                num: '04',
                title: 'Share & Download',
                desc: 'Download the original PDF or add the verified credential to LinkedIn.',
                accent: 'text-cyan-400',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bento-card p-6 flex flex-col justify-between min-h-[200px]"
              >
                <span className={`font-mono text-xs font-semibold ${step.accent}`}>
                  STEP {step.num}
                </span>
                <div className="mt-8">
                  <h3 className="font-display text-lg font-semibold text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/55 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Stats Strip ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { value: '100%', label: 'Secure & Verified', sub: 'Unique cryptographic IDs' },
              { value: '24/7', label: 'Always Available', sub: 'Cloud-backed uptime' },
              { value: 'Instant', label: 'Verification', sub: 'Zero manual approval wait' },
            ].map((s) => (
              <div key={s.label} className="bento-card p-8 text-center">
                <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight gradient-text mb-2">
                  {s.value}
                </div>
                <div className="text-sm font-semibold text-white mb-1">{s.label}</div>
                <div className="text-xs text-white/45">{s.sub}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Pre-Footer Glow CTA ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="relative rounded-none border border-white/[0.12] bg-[#090A0E] p-10 sm:p-16 text-center overflow-hidden">
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 65% 80% at 50% 100%, rgba(0, 153, 255, 0.25), transparent 70%)',
              }}
            />
            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white mb-4">
                Ready to verify a credential?
              </h2>
              <p className="text-sm sm:text-base text-white/60 mb-8">
                Enter your credential ID to inspect and validate your official DOT SPPU certificate right now.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/verify" className="btn-primary px-8 py-3.5 text-sm">
                  Verify Now
                </Link>
                <Link href="/signup" className="btn-primary px-8 py-3.5 text-sm bg-green-500 hover:bg-green-600">
                  Register Institution
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
