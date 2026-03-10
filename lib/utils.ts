import { nanoid } from 'nanoid';

export function generateCredentialId(): string {
  return `DOT-SPPU-${nanoid(8).toUpperCase()}`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Fixed date for certificate generation (17 Feb 2026)
// Change this date when needed
export function getCertificateDate(): string {
  // Uncomment the line below to use fixed date
  return '17 February 2026';
  
  // Comment out the line above and uncomment below to use current date
  // return formatDate(new Date());
}
