import type { Rule } from 'antd/es/form';

/**
 * Minimum length validation
 * @param min minimum characters
 * @param message optional custom message
 * @returns AntD Rule
 */
export const minLength = (min: number, message?: string): Rule => {
  if (!Number.isInteger(min) || min < 0) {
    throw new RangeError('minLength must be a non-negative integer');
  }

  return {
    min,
    message: message || `Minimum ${min} characters required`,
  };
};
