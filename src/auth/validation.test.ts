import { validateCredentials } from './validation';

describe('validateCredentials', () => {
  it('accepts a normal email and password', () => {
    expect(validateCredentials('me@example.com', 'correct horse')).toBeNull();
  });

  it('ignores spaces around the email', () => {
    expect(validateCredentials('  me@example.com ', 'correct horse')).toBeNull();
  });

  it.each(['', 'me', 'me@', '@example.com', 'me@example', 'me @example.com', 'a@b@c.com'])(
    'rejects the email %p',
    (email) => {
      expect(validateCredentials(email, 'correct horse')).toBe('Enter a valid email address.');
    },
  );

  it('rejects an email longer than 254 characters', () => {
    const email = `${'a'.repeat(250)}@example.com`;
    expect(validateCredentials(email, 'correct horse')).toBe('Enter a valid email address.');
  });

  it('requires at least 8 password characters', () => {
    expect(validateCredentials('me@example.com', '1234567')).toMatch(/at least 8/);
    expect(validateCredentials('me@example.com', '12345678')).toBeNull();
  });

  it('allows at most 72 bytes of password', () => {
    expect(validateCredentials('me@example.com', 'a'.repeat(72))).toBeNull();
    expect(validateCredentials('me@example.com', 'a'.repeat(73))).toMatch(/at most 72 bytes/);
  });

  it('counts bytes, not characters, so 40 three-byte characters are too long', () => {
    expect(validateCredentials('me@example.com', '€'.repeat(24))).toBeNull(); // 72 bytes
    expect(validateCredentials('me@example.com', '€'.repeat(40))).toMatch(/at most 72 bytes/);
  });
});
