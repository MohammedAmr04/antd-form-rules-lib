import type { FormItemProps, Rule } from 'antd/es/form';

/**
 * Validate that a field matches another field in the same Ant Design form.
 * Use the returned rule with Form.Item `dependencies` so changes to the
 * referenced field trigger validation again.
 */
export const matchesField = (
  fieldName: NonNullable<FormItemProps['name']>,
  message = 'Values do not match',
): Rule =>
  (form) => ({
    validator: (_, value) => {
      if (value === undefined || value === null || value === '') {
        return Promise.resolve();
      }

      return value === form.getFieldValue(fieldName)
        ? Promise.resolve()
        : Promise.reject(new Error(message));
    },
  });
