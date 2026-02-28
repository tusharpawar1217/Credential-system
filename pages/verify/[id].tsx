import { GetServerSideProps } from 'next';
import clientPromise from '@/lib/mongodb';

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

        <div className="mt-6 text-center">
          <a
            href={certificate.certificateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            View Certificate
          </a>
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
