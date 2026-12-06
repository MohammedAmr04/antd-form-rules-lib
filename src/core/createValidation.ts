import type { Rule } from 'antd/es/form';

type ValidationRuleMap = Record<string, readonly Rule[]>;

export type Validation<T extends ValidationRuleMap> = {
  get<K extends keyof T>(key: K, extraRules?: readonly Rule[]): Rule[];
};

/**
 * Create an isolated, type-safe accessor for reusable Ant Design rules.
 *
 * The returned accessor never mutates the supplied configuration and returns
 * a new array for every lookup, so it is safe to use across Form.Item props.
 */
export function createValidation<const T extends ValidationRuleMap>(
  config: T,
): Validation<T> {
  return {
    get(key, extraRules) {
      if (!Object.prototype.hasOwnProperty.call(config, key)) {
        throw new Error(`Unknown validation field: ${String(key)}`);
      }

      const rules = config[key];
      return extraRules ? [...rules, ...extraRules] : [...rules];
    },
  };
}
