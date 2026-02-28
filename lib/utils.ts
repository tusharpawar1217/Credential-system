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
