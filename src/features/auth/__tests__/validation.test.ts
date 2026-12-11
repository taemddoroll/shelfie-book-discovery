import {loginSchema, registerSchema} from '../validation';

describe('loginSchema', () => {
  it('accepts a valid username and password', () => {
    const result = loginSchema.safeParse({username: 'emilys', password: 'emilyspass'});
    expect(result.success).toBe(true);
  });

  it('rejects a username shorter than 3 characters', () => {
    const result = loginSchema.safeParse({username: 'ab', password: 'emilyspass'});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['username']);
    }
  });

  it('rejects a password shorter than 6 characters', () => {
    const result = loginSchema.safeParse({username: 'emilys', password: '123'});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(['password']);
    }
  });
});

describe('registerSchema', () => {
  const validInput = {
    firstName: 'Emily',
    lastName: 'Smith',
    username: 'emily_smith',
    email: 'emily@example.com',
    password: 'password1',
    confirmPassword: 'password1',
  };

  it('accepts matching, well-formed input', () => {
    expect(registerSchema.safeParse(validInput).success).toBe(true);
  });

  it('rejects an invalid email address', () => {
    const result = registerSchema.safeParse({...validInput, email: 'not-an-email'});
    expect(result.success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({...validInput, confirmPassword: 'different'});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some(issue => issue.path.includes('confirmPassword'))).toBe(true);
    }
  });

  it('rejects a username with invalid characters', () => {
    const result = registerSchema.safeParse({...validInput, username: 'emily smith!'});
    expect(result.success).toBe(false);
  });
});
