import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-gray-800 mb-2">
            DOT Certificate Platform
          </h1>
          <p className="text-xl text-gray-600">
            Department of Technology, SPPU
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/verify"
              className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition text-lg font-medium"
            >
              Verify Certificate
            </Link>
            <Link
              href="/login"
              className="inline-block bg-gray-600 text-white px-8 py-3 rounded-lg hover:bg-gray-700 transition text-lg font-medium"
            >
              Admin Login
            </Link>
          </div>
          
          <p className="text-sm text-gray-500 mt-6">
            Secure, verifiable digital certificates for DOT events and achievements
          </p>
        </div>
      </div>
    </div>
  );
}
