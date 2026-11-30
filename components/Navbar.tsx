import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface NavbarProps {
  variant?: 'public' | 'admin';
  activeRoute?: 'home' | 'verify' | 'dashboard' | 'certificates' | 'statistics';
  onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  variant = 'public',
  activeRoute = 'home',
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (variant === 'admin') {
    return (
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-none bg-white/[0.06] border border-white/[0.1] flex items-center justify-center p-1.5 group-hover:border-white/25 transition-colors">
                <Image
                  src="/dot-logo.png"
                  alt="DOT Logo"
                  width={28}
                  height={28}
                  className="object-contain brightness-110"
                />
              </div>
              <div>
                <span className="text-sm font-semibold tracking-tight text-white block leading-none">
                  DOT Certificate Studio
                </span>
                <span className="text-[11px] text-white/45 font-medium">
                  Admin Workspace
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 bg-white/[0.04] border border-white/[0.08] rounded-none p-1">
              <Link
                href="/dashboard"
                className={`px-3.5 py-1.5 rounded-none text-xs font-medium transition-all ${
                  activeRoute === 'dashboard'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/certificates"
                className={`px-3.5 py-1.5 rounded-none text-xs font-medium transition-all ${
                  activeRoute === 'certificates'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Certificates
              </Link>
              <Link
                href="/statistics"
                className={`px-3.5 py-1.5 rounded-none text-xs font-medium transition-all ${
                  activeRoute === 'statistics'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Statistics
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/verify"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-xs font-medium text-white/70 hover:text-white border border-white/[0.1] hover:border-white/[0.2] transition-all"
            >
              Verify Portal
            </Link>
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-none text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/25 hover:bg-red-500/20 hover:text-red-300 transition-all"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            )}
          </div>
        </div>

        {/* Mobile admin nav */}
        <div className="md:hidden border-t border-white/[0.06] px-4 py-2 flex items-center gap-2 overflow-x-auto">
          <Link
            href="/dashboard"
            className={`px-3 py-1 rounded-none text-xs font-medium whitespace-nowrap ${
              activeRoute === 'dashboard' ? 'bg-white text-black' : 'text-white/60 bg-white/[0.04]'
            }`}
          >
            Dashboard
          </Link>
          <Link
            href="/certificates"
            className={`px-3 py-1 rounded-none text-xs font-medium whitespace-nowrap ${
              activeRoute === 'certificates' ? 'bg-white text-black' : 'text-white/60 bg-white/[0.04]'
            }`}
          >
            Certificates
          </Link>
          <Link
            href="/statistics"
            className={`px-3 py-1 rounded-none text-xs font-medium whitespace-nowrap ${
              activeRoute === 'statistics' ? 'bg-white text-black' : 'text-white/60 bg-white/[0.04]'
            }`}
          >
            Statistics
          </Link>
        </div>
      </header>
    );
  }

  return (
    <div className="sticky top-4 z-50 px-4">
      <nav className="max-w-5xl mx-auto rounded-none border border-white/[0.1] bg-black/75 backdrop-blur-xl px-4 sm:px-5 h-14 flex items-center justify-between shadow-[0_8px_40px_rgba(0,0,0,0.65)]">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex items-center gap-1">
            <div className="w-7 h-7 rounded-none bg-white/95 p-1 flex items-center justify-center border border-white/20">
              <Image src="/sppu-logo.png" alt="SPPU" width={20} height={20} className="object-contain" />
            </div>
            <div className="w-7 h-7 rounded-none bg-white/95 p-1 flex items-center justify-center border border-white/20">
              <Image src="/dot-logo.png" alt="DOT" width={20} height={20} className="object-contain" />
            </div>
          </div>
          <span className="font-display font-semibold text-sm tracking-tight text-white">
            DOT<span className="text-white/45 font-normal"> · Credentials</span>
          </span>
        </Link>

        {/* Center Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/#features"
            className="text-xs font-medium text-white/65 hover:text-white transition-colors"
          >
            Features
          </Link>
          <Link
            href="/#workflow"
            className="text-xs font-medium text-white/65 hover:text-white transition-colors"
          >
            Workflow
          </Link>
          <Link
            href="/verify"
            className={`text-xs font-medium transition-colors ${
              activeRoute === 'verify' ? 'text-white' : 'text-white/65 hover:text-white'
            }`}
          >
            Verify ID
          </Link>
          <Link
            href="/login"
            className="text-xs font-medium text-white/65 hover:text-white transition-colors"
          >
            Admin Portal
          </Link>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-none text-xs font-medium text-white/75 hover:text-white hover:bg-white/[0.08] transition-all"
          >
            Sign in
          </Link>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-none text-xs font-semibold bg-white text-black hover:bg-white/90 transition-all shadow-[0_0_20px_rgba(255,255,255,0.18)]"
          >
            Verify
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-1.5 rounded-none text-white/70 hover:text-white hover:bg-white/10 transition"
            aria-label="Toggle Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 rounded-none border border-white/[0.1] bg-[#0B0B0D]/95 backdrop-blur-xl p-4 flex flex-col gap-2 shadow-2xl">
          <Link href="/#features" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-none text-sm text-white/75 hover:text-white hover:bg-white/[0.06]">
            Features
          </Link>
          <Link href="/#workflow" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-none text-sm text-white/75 hover:text-white hover:bg-white/[0.06]">
            Workflow
          </Link>
          <Link href="/verify" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-none text-sm text-white/75 hover:text-white hover:bg-white/[0.06]">
            Verify Certificate
          </Link>
          <Link href="/login" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-none text-sm text-white/75 hover:text-white hover:bg-white/[0.06]">
            Admin Login
          </Link>
        </div>
      )}
    </div>
  );
};

export default Navbar;
