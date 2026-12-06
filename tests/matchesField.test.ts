import type { FormInstance, RuleObject, RuleRender } from 'antd/es/form';
import { matchesField } from '../src/rules/matchesField';

const getRule = (fieldName: Parameters<typeof matchesField>[0], value: unknown, current: unknown) => {
  const form = {
    getFieldValue: (name: unknown) => (name === fieldName ? current : undefined),
  } as FormInstance;
  const rule = (matchesField(fieldName) as RuleRender)(form) as RuleObject;

  return rule.validator!(rule, value, () => undefined);
};

describe('matchesField rule', () => {
  it('resolves when the values match', async () => {
    await expect(getRule('password', 'secret', 'secret')).resolves.toBeUndefined();
  });

  it('rejects when the values differ', async () => {
    await expect(getRule('password', 'different', 'secret')).rejects.toThrow('Values do not match');
  });

  it('allows an empty optional value', async () => {
    await expect(getRule('password', '', 'secret')).resolves.toBeUndefined();
    await expect(getRule('password', undefined, 'secret')).resolves.toBeUndefined();
  });

  it('supports nested field paths', async () => {
    const fieldName = ['users', 0, 'password'] as const;
    const form = {
      getFieldValue: (name: unknown) => (name === fieldName ? 'secret' : undefined),
    } as FormInstance;
    const rule = (matchesField(fieldName) as RuleRender)(form) as RuleObject;

    await expect(rule.validator!(rule, 'secret', () => undefined)).resolves.toBeUndefined();
  });
});
