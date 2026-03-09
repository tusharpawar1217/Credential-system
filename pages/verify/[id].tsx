import { GetServerSideProps } from 'next';
import clientPromise from '@/lib/mongodb';
import { getCustomCertificateUrl } from '@/lib/storage';
import React from 'react';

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

  const shareOnLinkedIn = () => {
    if (!certificate) return;
    
    const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${certificate.credentialId}`;
    const certificationName = `${certificate.grade} - ${certificate.eventName}`;
    const organizationName = 'Department of Technology, Savitribai Phule Pune University';
    const issueDate = certificate.issueDate;
    
    // LinkedIn Add to Profile URL
    const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(certificationName)}&organizationName=${encodeURIComponent(organizationName)}&issueYear=${encodeURIComponent(new Date(issueDate).getFullYear())}&issueMonth=${encodeURIComponent(new Date(issueDate).getMonth() + 1)}&certUrl=${encodeURIComponent(verifyUrl)}&certId=${encodeURIComponent(certificate.credentialId)}`;
    
    window.open(linkedInUrl, '_blank', 'width=600,height=600');
  };

  if (!certificate) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Invalid Certificate</h1>
          <p className="text-gray-600">This credential ID does not exist in our records.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Certificate Preview Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-[#17594A] to-[#4FB09E] p-6 text-white">
            <div className="flex items-center justify-center gap-3">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h1 className="text-3xl font-bold">Certificate Preview</h1>
            </div>
          </div>

          {/* PDF Viewer */}
          <div className="p-4 bg-gray-50">
            <div className="bg-white rounded-lg shadow-inner overflow-hidden" style={{ height: '600px' }}>
              <iframe
                src={certificate.certificateUrl}
                className="w-full h-full"
                title="Certificate Preview"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-6 bg-white border-t flex gap-4 justify-center flex-wrap">
            <button
              onClick={() => setShowVerificationModal(true)}
              className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Verify Certificate
            </button>

            <a
              href={certificate.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Certificate
            </a>

            <button
              onClick={shareOnLinkedIn}
              className="inline-flex items-center gap-2 bg-[#0A66C2] text-white px-6 py-3 rounded-lg hover:bg-[#004182] transition shadow-md"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              Add to LinkedIn
            </button>
          </div>
        </div>

        {/* Verification Modal */}
        {showVerificationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowVerificationModal(false)}>
            <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              {/* Modal Header */}
              <div className="p-6 border-b flex items-center justify-between">
                <h2 className="text-3xl font-serif text-gray-800">Verification</h2>
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Issued On */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">Issued on {certificate.issueDate}</p>
                  </div>
                </div>

                <div className="border-t border-gray-200"></div>

                {/* Issued By */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">Issued by Department of Technology, SPPU</p>
                  </div>
                </div>

                <div className="border-t border-gray-200"></div>

                {/* Issued To */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">Issued to {certificate.name}</p>
                  </div>
                </div>

                <div className="border-t border-gray-200"></div>

                {/* Event */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">For {certificate.eventName} - {certificate.grade}</p>
                  </div>
                </div>

                <div className="border-t border-gray-200"></div>

                {/* Credential ID */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">Credential ID: {certificate.credentialId}</p>
                  </div>
                </div>

                <div className="border-t border-gray-200"></div>

                {/* Last Verified */}
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-lg text-gray-700">Last verified {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 bg-gray-50 border-t">
                <button
                  onClick={() => setShowVerificationModal(false)}
                  className="w-full bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-900 transition font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Verification Details Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-green-50 border-b border-green-200 p-6">
            <div className="flex items-center gap-3 justify-center">
              <div className="bg-green-100 p-2 rounded-full">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-800">Certificate Verified</h2>
                <p className="text-green-600">This certificate is authentic and valid</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Issued To</p>
                      <p className="text-lg font-semibold text-gray-900">{certificate.name}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Issued By</p>
                      <p className="text-lg font-semibold text-gray-900">Department of Technology</p>
                      <p className="text-sm text-gray-600">Savitribai Phule Pune University</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Issue Date</p>
                      <p className="text-lg font-semibold text-gray-900">{certificate.issueDate}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Event</p>
                      <p className="text-lg font-semibold text-gray-900">{certificate.eventName}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Achievement</p>
                      <p className="text-lg font-semibold text-gray-900">{certificate.grade}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#4FB09E] mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 font-medium">Credential ID</p>
                      <p className="text-lg font-mono font-semibold text-gray-900">{certificate.credentialId}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-blue-600 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div className="flex-1">
                      <p className="text-sm text-blue-600 font-medium">Last Verified</p>
                      <p className="text-lg font-semibold text-blue-900">{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      <p className="text-xs text-blue-600 mt-1">Just now</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t p-4 text-center">
            <p className="text-sm text-gray-600">
              This certificate can be verified anytime using the credential ID or QR code
            </p>
          </div>
        </div>
      </div>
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
