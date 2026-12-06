# antd-form-rules-lib

A lightweight validation library for **Ant Design Forms**. Centralizes all form validation rules in one place and allows reusable, flexible, and easy-to-maintain validations across your project.

---

## Features

- ✅ **Required**: Make fields mandatory
- ✅ **Email**: Validate email format
- ✅ **Min/Max Length**: Check string lengths
- ✅ **Pattern**: Custom regex validation
- ✅ **Confirm Password**: Match password and confirm password fields
- ✅ **Strong Password**: Enforce strong password rules
- ✅ **Extra Rules**: Easily merge extra rules per field without modifying the main config

---

## Installation

```bash
npm install antd-form-rules-lib
# or
yarn add antd-form-rules-lib
```

---

## Quick Start

### 1. Configure Validation

Create a config file (e.g. `validationConfig.ts`):

```ts
import { createValidation, strongPassword, email, required } from 'antd-form-rules-lib';

export const validation = createValidation({
  email: [required(), email()],
  password: [required(), strongPassword()],
});

```

### 2. Use the typed rules in your form

```tsx
import { Form, Input } from 'antd';
import { validation } from './validationConfig';

export default function RegisterForm() {
  return (
    <Form>
      <Form.Item label="Email" name="email" rules={validation.get('email')}>
        <Input />
      </Form.Item>
      <Form.Item
        label="Password"
        name="password"
        rules={validation.get('password')}
      >
        <Input.Password />
      </Form.Item>
    </Form>
  );
}
```

---

## API Reference

### Validation Rule Creators

- `required(message?)` — Field is required
- `email(message?)` — Validates email format
- `minLength(min, message?)` — Minimum string length
- `maxLength(max, message?)` — Maximum string length
- `pattern(regex, message)` — Custom regex validation
- `strongPassword(message?)` — Strong password enforcement
- `matchesField(fieldName, message?)` — Matches another field in the same form
- `numberRange(min, max, message?)` — Number range validation
- `url(message?)` — URL validation

`numberRange` is intended for numeric controls such as Ant Design's `InputNumber`. A text `Input` supplies a string value, so use a transform or a numeric control when a number rule is required. `strongPassword` requires at least eight characters, one uppercase letter, one lowercase letter, one digit, and one of `!@#$%^&*`.

> See [src/rules/](src/rules/) for all available rules and their options.

### Core Functions

- `createValidation(config)` — Create an isolated typed rule accessor

For cross-field rules, add the referenced field to `Form.Item`'s `dependencies` so Ant Design revalidates when it changes:

```tsx
<Form.Item
  name="passwordConfirmation"
  dependencies={['password']}
  rules={[matchesField('password')]}
>
  <Input.Password />
</Form.Item>
```

---

## Contributing

Contributions are welcome!  
Feel free to open issues or submit pull requests.
