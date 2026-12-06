import { createValidation, required } from 'antd-form-rules-lib';

const validation = createValidation({ username: [required()] });
if (validation.get('username').length !== 1) {
  throw new Error('ESM consumer could not read validation rules');
}

console.log('esm consumer ok');
