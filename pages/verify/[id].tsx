import { GetServerSideProps } from 'next';
import clientPromise from '@/lib/mongodb';
import { getCustomCertificateUrl } from '@/lib/storage';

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
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md max-w-2xl w-full">
        <div className="text-center mb-6">
          <div className="inline-block bg-green-100 p-3 rounded-full mb-4">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-green-600 mb-2">Certificate Verified</h1>
          <p className="text-gray-600">This certificate is authentic and issued by DOT, SPPU</p>
        </div>

        <div className="border-t border-b py-6 space-y-4">
          <div>
            <p className="text-sm text-gray-500">Recipient</p>
            <p className="text-lg font-semibold">{certificate.name}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Event</p>
            <p className="text-lg font-semibold">{certificate.eventName}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Achievement</p>
            <p className="text-lg font-semibold">{certificate.grade}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Credential ID</p>
            <p className="text-lg font-mono">{certificate.credentialId}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Issue Date</p>
            <p className="text-lg">{certificate.issueDate}</p>
          </div>
        </div>

        <div className="mt-6 flex gap-4 justify-center">
          <a
            href={certificate.certificateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            View Certificate
          </a>

          <button
            onClick={shareOnLinkedIn}
            className="inline-flex items-center gap-2 bg-[#0A66C2] text-white px-6 py-3 rounded-lg hover:bg-[#004182] transition"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            Add to LinkedIn
          </button>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Department of Technology, Savitribai Phule Pune University
        </p>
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
