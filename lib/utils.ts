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

// Normalize grade/achievement values for consistent storage and statistics
export function normalizeGrade(grade: string): string {
  if (!grade) return grade;
  
  // Convert to lowercase and trim for comparison
  const normalized = grade.toLowerCase().trim();
  
  // Map variations to standard values
  const gradeMap: { [key: string]: string } = {
    'winner': 'Winner',
    'first prize': 'First Prize',
    'first': 'First Prize',
    '1st prize': 'First Prize',
    '1st': 'First Prize',
    'second prize': 'Second Prize',
    'second': 'Second Prize',
    '2nd prize': 'Second Prize',
    '2nd': 'Second Prize',
    'third prize': 'Third Prize',
    'third': 'Third Prize',
    '3rd prize': 'Third Prize',
    '3rd': 'Third Prize',
    'runner up': 'Runner Up',
    'runner-up': 'Runner Up',
    'runnerup': 'Runner Up',
    'participant': 'Participant',
    'participation': 'Participant',
    'excellence': 'Excellence',
    'outstanding performance': 'Outstanding Performance',
    'outstanding': 'Outstanding Performance',
  };
  
  // Return mapped value or original with proper capitalization
  return gradeMap[normalized] || grade.trim();
}
