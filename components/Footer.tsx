import React from 'react';
import Link from 'next/link';
import {
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  ShieldCheckIcon,
  DocumentCheckIcon,
} from '@heroicons/react/24/outline';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/[0.08] text-white relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-[#0099FF]/40 to-transparent" />

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-14">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-none bg-[#0099FF]/15 border border-[#0099FF]/30 flex items-center justify-center">
                <DocumentCheckIcon className="w-5 h-5 text-[#0099FF]" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold tracking-tight text-white">
                  DOT Certificate Platform
                </h3>
                <p className="text-xs text-white/45">
                  Department of Technology · SPPU
                </p>
              </div>
            </div>

            <p className="text-sm text-white/55 leading-relaxed max-w-sm">
              Secure, verifiable digital certificates engineered for the Department of Technology,
              Savitribai Phule Pune University. Instant cryptographic verification, QR embeds, and
              one-click LinkedIn credentials.
            </p>

            {/* Minimal Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-none bg-white/[0.04] border border-white/[0.08] text-xs text-white/65">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Verification Engine Operational
            </div>
          </div>

          {/* Platform Column */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/verify" className="text-white/65 hover:text-white transition-colors">
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-white/65 hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
              <li>
                <Link href="/certificates" className="text-white/65 hover:text-white transition-colors">
                  Certificate Manager
                </Link>
              </li>
              <li>
                <Link href="/statistics" className="text-white/65 hover:text-white transition-colors">
                  Analytics &amp; Reports
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-white/65 hover:text-white transition-colors">
                  Admin Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Capabilities Column */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Capabilities
            </h4>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li>Digital Certification</li>
              <li>QR Code Verification</li>
              <li>Bulk CSV Issuance</li>
              <li>LinkedIn Integration</li>
              <li>Organizer Credentials</li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40">
              Contact
            </h4>
            <div className="space-y-3 text-sm text-white/60">
              <div className="flex items-start gap-2.5">
                <MapPinIcon className="w-4 h-4 text-[#0099FF] mt-0.5 flex-shrink-0" />
                <span>
                  Department of Technology, SPPU, Pune 411007
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <PhoneIcon className="w-4 h-4 text-[#0099FF] flex-shrink-0" />
                <a href="tel:+918485833673" className="hover:text-white transition-colors">
                  +91 8485833673
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <EnvelopeIcon className="w-4 h-4 text-[#0099FF] flex-shrink-0" />
                <a href="mailto:support@certifipro.edu" className="hover:text-white transition-colors">
                  support@certifipro.edu
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <ClockIcon className="w-4 h-4 text-[#0099FF] mt-0.5 flex-shrink-0" />
                <span className="text-xs leading-relaxed">
                  Mon - Fri: 9:00 AM - 6:00 PM<br />
                  Sat: 9:00 AM - 2:00 PM
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Pills */}
        <div className="border-t border-white/[0.08] pt-8 pb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-white/[0.04] border border-white/[0.08] text-xs text-white/60">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
              SSL Encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-white/[0.04] border border-white/[0.08] text-xs text-white/60">
              <DocumentCheckIcon className="w-3.5 h-3.5 text-[#0099FF]" />
              Unique Credential IDs
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-none bg-white/[0.04] border border-white/[0.08] text-xs text-white/60">
              QR Tamper Protection
            </span>
          </div>

          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} DOT Certificate Platform · Savitribai Phule Pune University
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
