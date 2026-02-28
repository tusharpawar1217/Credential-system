import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function uploadToStorage(
  pdfBuffer: Buffer,
  fileName: string
): Promise<string> {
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
