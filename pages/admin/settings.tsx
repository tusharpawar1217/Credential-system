import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import RoleGuard from '@/components/RoleGuard';

interface InstitutionData {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  status: string;
  subscriptionPlan: string;
  maxCertificates: number;
  certificatesIssued: number;
  logoUrl?: string;
  signatureUrl?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  createdAt: string;
}

export default function InstitutionSettings() {
  const router = useRouter();
  const [institution, setInstitution] = useState<InstitutionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingSignature, setUploadingSignature] = useState(false);

  useEffect(() => {
    fetchInstitutionData();
  }, []);

  const fetchInstitutionData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const institutionId = localStorage.getItem('institutionId');

      const response = await fetch(`/api/institutions/${institutionId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch institution data');
      }

      const data = await response.json();
      setInstitution(data.institution);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBasicInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institution) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const token = localStorage.getItem('token');
      const response = await fetch('/api/institutions/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          institutionId: institution._id,
          name: institution.name,
          email: institution.email,
          phone: institution.phone,
          address: institution.address,
          signatoryName: institution.signatoryName,
          signatoryTitle: institution.signatoryTitle
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update institution');
      }

      setSuccess('Settings saved successfully!');
      localStorage.setItem('institutionName', institution.name);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Logo file size must be less than 2MB');
      return;
    }

    try {
      setUploadingLogo(true);
      setError('');

      const formData = new FormData();
      formData.append('logo', file);
      formData.append('institutionId', institution?._id || '');

      const token = localStorage.getItem('token');
      const response = await fetch('/api/institutions/upload-branding', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to upload logo');
      }

      const data = await response.json();
      setInstitution(prev => prev ? { ...prev, logoUrl: data.logoUrl } : null);
      setSuccess('Logo uploaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSignatureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Signature file size must be less than 2MB');
      return;
    }

    try {
      setUploadingSignature(true);
      setError('');

      const formData = new FormData();
      formData.append('signature', file);
      formData.append('institutionId', institution?._id || '');

      const token = localStorage.getItem('token');
      const response = await fetch('/api/institutions/upload-branding', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to upload signature');
      }

      const data = await response.json();
      setInstitution(prev => prev ? { ...prev, signatureUrl: data.signatureUrl } : null);
      setSuccess('Signature uploaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploadingSignature(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-white/70">Loading settings...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <RoleGuard allowedRoles={['institution_admin']}>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold">Institution Settings</h1>
            <p className="text-white/70 mt-1">Manage your institution profile and branding</p>
          </div>

          {/* Messages */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 text-green-400">
              {success}
            </div>
          )}

          {institution && (
            <>
              {/* Status & Quota Card */}
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">Account Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="text-sm text-white/70">Status</label>
                    <div className="mt-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        institution.status === 'active'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {institution.status.charAt(0).toUpperCase() + institution.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-white/70">Subscription Plan</label>
                    <div className="mt-2 text-lg font-medium capitalize">{institution.subscriptionPlan}</div>
                  </div>
                  <div>
                    <label className="text-sm text-white/70">Certificate Quota</label>
                    <div className="mt-2 text-lg font-medium">
                      {institution.certificatesIssued} / {institution.maxCertificates}
                    </div>
                    <div className="text-xs text-white/50 mt-1">
                      {((institution.certificatesIssued / institution.maxCertificates) * 100).toFixed(1)}% used
                    </div>
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <form onSubmit={handleSaveBasicInfo} className="bg-white/3 border border-white/10 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-6">Basic Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Institution Name *</label>
                    <input
                      type="text"
                      value={institution.name}
                      onChange={(e) => setInstitution({ ...institution, name: e.target.value })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <input
                      type="email"
                      value={institution.email}
                      onChange={(e) => setInstitution({ ...institution, email: e.target.value })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <input
                      type="tel"
                      value={institution.phone || ''}
                      onChange={(e) => setInstitution({ ...institution, phone: e.target.value })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Street Address</label>
                    <input
                      type="text"
                      value={institution.address?.street || ''}
                      onChange={(e) => setInstitution({
                        ...institution,
                        address: { ...institution.address, street: e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input
                      type="text"
                      value={institution.address?.city || ''}
                      onChange={(e) => setInstitution({
                        ...institution,
                        address: { ...institution.address, city: e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">State/Province</label>
                    <input
                      type="text"
                      value={institution.address?.state || ''}
                      onChange={(e) => setInstitution({
                        ...institution,
                        address: { ...institution.address, state: e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Country</label>
                    <input
                      type="text"
                      value={institution.address?.country || ''}
                      onChange={(e) => setInstitution({
                        ...institution,
                        address: { ...institution.address, country: e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">ZIP/Postal Code</label>
                    <input
                      type="text"
                      value={institution.address?.zipCode || ''}
                      onChange={(e) => setInstitution({
                        ...institution,
                        address: { ...institution.address, zipCode: e.target.value }
                      })}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-white/10">
                  <h3 className="text-lg font-bold mb-4">Signatory Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Signatory Name</label>
                      <input
                        type="text"
                        value={institution.signatoryName || ''}
                        onChange={(e) => setInstitution({ ...institution, signatoryName: e.target.value })}
                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="e.g., Dr. John Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Signatory Title</label>
                      <input
                        type="text"
                        value={institution.signatoryTitle || ''}
                        onChange={(e) => setInstitution({ ...institution, signatoryTitle: e.target.value })}
                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="e.g., Head of Department"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 rounded-lg font-medium transition-colors"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>

              {/* Branding Assets */}
              <div className="bg-white/3 border border-white/10 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-6">Branding Assets</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Institution Logo</label>
                    <p className="text-sm text-white/50 mb-4">
                      Recommended: PNG or JPG, max 2MB, transparent background
                    </p>
                    
                    {institution.logoUrl && (
                      <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/10">
                        <img
                          src={institution.logoUrl}
                          alt="Institution Logo"
                          className="max-h-24 object-contain"
                        />
                      </div>
                    )}
                    
                    <label className="block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                      <div className="cursor-pointer px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-center transition-colors">
                        {uploadingLogo ? 'Uploading...' : institution.logoUrl ? 'Change Logo' : 'Upload Logo'}
                      </div>
                    </label>
                  </div>

                  {/* Signature Upload */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Signature</label>
                    <p className="text-sm text-white/50 mb-4">
                      Recommended: PNG with transparent background, max 2MB
                    </p>
                    
                    {institution.signatureUrl && (
                      <div className="mb-4 p-4 bg-white/5 rounded-lg border border-white/10">
                        <img
                          src={institution.signatureUrl}
                          alt="Signature"
                          className="max-h-24 object-contain"
                        />
                      </div>
                    )}
                    
                    <label className="block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSignatureUpload}
                        disabled={uploadingSignature}
                        className="hidden"
                      />
                      <div className="cursor-pointer px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-center transition-colors">
                        {uploadingSignature ? 'Uploading...' : institution.signatureUrl ? 'Change Signature' : 'Upload Signature'}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </RoleGuard>
    </AdminLayout>
  );
}
