import { getJwtSecret } from './get-jwt-secret.js';

describe('getJwtSecret', () => {
  const originalSecret = process.env.JWT_SECRET;

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it('returns a configured secret with at least 32 characters', () => {
    process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters';

    expect(getJwtSecret()).toBe(process.env.JWT_SECRET);
  });

  it('fails clearly when the secret is missing or too short', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow('JWT_SECRET must be set');

    process.env.JWT_SECRET = 'too-short';
    expect(() => getJwtSecret()).toThrow('JWT_SECRET must be set');
  });
});
