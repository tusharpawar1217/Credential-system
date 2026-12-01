import { GetServerSideProps } from 'next';
import Link from 'next/link';
import clientPromise from '@/lib/mongodb';
import { getCustomCertificateUrl } from '@/lib/storage';
import React from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

interface VerifyProps {
  certificate: {
    name: string;
    eventName: string;
    grade: string;
    credentialId: string;
    issueDate: string;
    certificateUrl: string;
  } | null;
}

export default function Verify({ certificate }: VerifyProps) {
  const [showVerificationModal, setShowVerificationModal] = React.useState(false);

  // Log verification when certificate is viewed
  React.useEffect(() => {
    if (certificate) {
      fetch('/api/certificates/log-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credentialId: certificate.credentialId }),
      }).catch(err => console.error('Failed to log verification:', err));
    }
  }, [certificate]);

  const shareOnLinkedIn = () => {
    if (!certificate) return;

    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${certificate.credentialId}`;
    const certificationName = `${certificate.grade} - ${certificate.eventName}`;
    // Use just the university name as it's more likely to be in LinkedIn's database
    const organizationName = 'Savitribai Phule Pune University';
    const issueDate = certificate.issueDate;

    // LinkedIn Add to Profile URL
    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(certificationName)}&organizationName=${encodeURIComponent(organizationName)}&issueYear=${encodeURIComponent(new Date(issueDate).getFullYear())}&issueMonth=${encodeURIComponent(new Date(issueDate).getMonth() + 1)}&certUrl=${encodeURIComponent(verifyUrl)}&certId=${encodeURIComponent(certificate.credentialId)}`;

    window.open(linkedInUrl, '_blank', 'width=600,height=600');
  };

  if (!certificate) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col">
        <Navbar variant="public" activeRoute="verify" />
        <div className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="card-glass p-8 sm:p-10 text-center max-w-md w-full">
            <div className="w-12 h-12 rounded-none bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto mb-4 text-red-400">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="font-display text-2xl font-bold text-white mb-2">Invalid Certificate</h1>
            <p className="text-sm text-white/60 mb-6">
              This credential ID does not exist in our records.
            </p>
            <Link href="/verify" className="btn-primary text-xs px-6 py-2.5">
              Try Another ID
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden flex flex-col">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px]"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(0, 153, 255, 0.18), transparent 75%)',
          }}
        />
      </div>

      <Navbar variant="public" activeRoute="verify" />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {/* Certificate Preview Frame */}
        <div className="card-glass overflow-hidden">
          <div className="px-6 py-5 border-b border-white/[0.08] bg-white/[0.02] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-none bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Certificate Preview
                </h1>
                <p className="text-xs font-mono text-white/50">{certificate.credentialId}</p>
              </div>
            </div>

            <span className="badge badge-success">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Verified Credential
            </span>
          </div>

          {/* PDF Viewer */}
          <div className="p-4 sm:p-6 bg-[#050507] framer-dots-bg">
            <div className="rounded-none border border-white/[0.1] bg-black overflow-hidden shadow-2xl" style={{ height: '600px' }}>
              <iframe
                src={certificate.certificateUrl}
                className="w-full h-full"
                title="Certificate Preview"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-6 border-t border-white/[0.08] bg-black/60 flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => setShowVerificationModal(true)}
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold px-6 py-3 rounded-none transition-all text-sm shadow-[0_0_24px_rgba(16,185,129,0.28)]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Verify Certificate
            </button>

            <a
              href={certificate.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-6 py-3 text-sm"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Certificate
            </a>

            <button
              onClick={shareOnLinkedIn}
              className="inline-flex items-center gap-2 bg-[#0A66C2] hover:bg-[#004182] text-white font-semibold px-6 py-3 rounded-none transition-all text-sm shadow-[0_0_24px_rgba(10,102,194,0.35)]"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              Add to LinkedIn
            </button>
          </div>
        </div>

        {/* Verification Modal */}
        {showVerificationModal && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
            onClick={() => setShowVerificationModal(false)}
          >
            <div
              className="bg-[#0B0B0D] border border-white/[0.12] rounded-none shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-white/[0.08] bg-emerald-500/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">Certificate Verified</h2>
                    <p className="text-xs text-emerald-400">Authentic &amp; valid record</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="p-1.5 rounded-none text-white/50 hover:text-white hover:bg-white/10 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-3">
                {[
                  { label: 'Issued To', value: certificate.name },
                  { label: 'Event', value: certificate.eventName },
                  { label: 'Achievement', value: certificate.grade },
                  { label: 'Issue Date', value: certificate.issueDate },
                ].map((row) => (
                  <div key={row.label} className="bg-white/[0.03] border border-white/[0.07] p-3.5 rounded-none">
                    <p className="text-[11px] uppercase tracking-wider text-white/45 font-medium mb-0.5">
                      {row.label}
                    </p>
                    <p className="text-sm font-semibold text-white">{row.value}</p>
                  </div>
                ))}

                <div className="bg-white/[0.03] border border-white/[0.07] p-3.5 rounded-none">
                  <p className="text-[11px] uppercase tracking-wider text-white/45 font-medium mb-0.5">
                    Issued By
                  </p>
                  <p className="text-sm font-semibold text-white">Department of Technology</p>
                  <p className="text-xs text-white/55">Savitribai Phule Pune University</p>
                </div>

                <div className="bg-white/[0.03] border border-white/[0.07] p-3.5 rounded-none">
                  <p className="text-[11px] uppercase tracking-wider text-white/45 font-medium mb-0.5">
                    Credential ID
                  </p>
                  <p className="text-sm font-mono font-semibold text-[#38BDF8]">
                    {certificate.credentialId}
                  </p>
                </div>

                <div className="bg-[#0099FF]/10 border border-[#0099FF]/25 p-3.5 rounded-none">
                  <p className="text-[11px] uppercase tracking-wider text-[#38BDF8] font-medium mb-0.5">
                    Last Verified
                  </p>
                  <p className="text-sm font-semibold text-white">
                    {new Date().toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-[#38BDF8]/80 mt-0.5">Just now</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params!;

  try {
    const client = await clientPromise;
    const db = client.db('dot-certificates');

    const certificate = await db.collection('certificates').findOne(
      { credentialId: id },
      { projection: { _id: 0, email: 0 } }
    );

    if (certificate) {
      // Replace Supabase URL with custom URL
      certificate.certificateUrl = getCustomCertificateUrl(certificate.credentialId);
    }

    return {
      props: {
        certificate: certificate ? JSON.parse(JSON.stringify(certificate)) : null,
      },
    };
  } catch (error) {
    return {
      props: {
        certificate: null,
      },
    };
  }
};
