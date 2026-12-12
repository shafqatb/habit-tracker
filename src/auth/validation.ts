// Supabase hashes passwords with bcrypt, which only looks at the first 72 bytes.
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;
const MAX_EMAIL_LENGTH = 254;

// Deliberately loose: something@something.something. The server is the real judge of an address.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns a message for the first problem found, or null when the input looks fine. */
export function validateCredentials(email: string, password: string): string | null {
  const trimmed = email.trim();
  if (trimmed.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use a password of at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  // Count bytes, not characters: bcrypt's limit is in bytes and an emoji or accented letter is 2 to 4.
  if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
    return `Use a shorter password (at most ${MAX_PASSWORD_BYTES} bytes, about ${MAX_PASSWORD_BYTES} letters).`;
  }
  return null;
}
