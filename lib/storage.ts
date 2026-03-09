import { createClient } from '@supabase/supabase-js';

// Use empty strings as fallback during build time
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export async function uploadToStorage(
  pdfBuffer: Buffer,
  fileName: string
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client not initialized. Check environment variables.');
  }

  const { data, error } = await supabase.storage
    .from('certificates')
    .upload(`public/${fileName}`, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data: urlData } = supabase.storage
    .from('certificates')
    .getPublicUrl(`public/${fileName}`);

  return urlData.publicUrl;
}

// Helper function to convert Supabase URL to custom URL
export function getCustomCertificateUrl(credentialId: string): string {
  return `${process.env.NEXT_PUBLIC_APP_URL}/api/certificates/download/${credentialId}`;
}
