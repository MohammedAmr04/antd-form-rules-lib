import type { Rule } from 'antd/es/form';

/**
 * Maximum length validation
 * @param max maximum characters
 * @param message optional custom message
 * @returns AntD Rule
 */
export const maxLength = (max: number, message?: string): Rule => {
  if (!Number.isInteger(max) || max < 0) {
    throw new RangeError('maxLength must be a non-negative integer');
  }

  return {
    max,
    message: message || `Maximum ${max} characters allowed`,
  };
};
