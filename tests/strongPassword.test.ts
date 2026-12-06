import { strongPassword } from '../src/rules/strongPassword';
import type { RuleObject } from 'antd/es/form';

describe('strongPassword rule', () => {
  it('should set correct pattern', () => {
    const rule = strongPassword() as RuleObject;
    expect(rule.pattern).toBeInstanceOf(RegExp);
    if (rule.pattern) {
      expect(rule.pattern.toString()).toContain('(?=.*[a-z])');
    }
  });

  it('should return default message when not provided', () => {
    const rule = strongPassword() as RuleObject;
    expect(rule.message).toBe(
      'Password must be at least 8 characters long and include uppercase, lowercase, number, and special character',
    );
  });

  it('should use custom message when provided', () => {
    const rule = strongPassword('Custom error') as RuleObject;
    expect(rule.message).toBe('Custom error');
  });

  it('should accept a password meeting every policy requirement', () => {
    const rule = strongPassword() as RuleObject;
    expect(rule.pattern?.test('Abcdef1!')).toBe(true);
  });

  it('should reject passwords missing one policy requirement', () => {
    const rule = strongPassword() as RuleObject;
    const pattern = rule.pattern as RegExp;

    expect(pattern.test('Abc1!')).toBe(false);
    expect(pattern.test('abcdefg1!')).toBe(false);
    expect(pattern.test('ABCDEFG1!')).toBe(false);
    expect(pattern.test('Abcdefgh!')).toBe(false);
    expect(pattern.test('Abcdefg1')).toBe(false);
  });
});
