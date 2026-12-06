import type { RuleObject } from 'antd/es/form';
import { createValidation } from '../src/core/createValidation';

describe('createValidation', () => {
  const usernameRule = { required: true, message: 'Username is required' } as RuleObject;
  const emailRule = { type: 'email', message: 'Invalid email' } as RuleObject;

  it('supports arbitrary field names and preserves configured order', () => {
    const validation = createValidation({
      username: [usernameRule],
      workEmail: [emailRule],
    });

    expect(validation.get('username')).toEqual([usernameRule]);
    expect(validation.get('workEmail')).toEqual([emailRule]);
  });

  it('appends extra rules without mutating the configured rules', () => {
    const validation = createValidation({ username: [usernameRule] });
    const extraRule = { min: 3, message: 'Too short' } as RuleObject;

    expect(validation.get('username', [extraRule])).toEqual([usernameRule, extraRule]);
    expect(validation.get('username')).toEqual([usernameRule]);
  });

  it('returns a fresh array for every lookup', () => {
    const validation = createValidation({ username: [usernameRule] });

    expect(validation.get('username')).not.toBe(validation.get('username'));
  });

  it('keeps independent validation instances isolated', () => {
    const first = createValidation({ username: [usernameRule] });
    const secondRule = { required: true, message: 'Second username' } as RuleObject;
    const second = createValidation({ username: [secondRule] });

    expect(first.get('username')).toEqual([usernameRule]);
    expect(second.get('username')).toEqual([secondRule]);
  });

  it('throws a clear error when a runtime key is unknown', () => {
    const validation = createValidation({ username: [usernameRule] });

    expect(() => (validation as { get: (key: string) => RuleObject[] }).get('missing')).toThrow(
      'Unknown validation field: missing',
    );
  });
});
