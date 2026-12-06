const { createValidation, required } = require('antd-form-rules-lib');

const validation = createValidation({ username: [required()] });
if (validation.get('username').length !== 1) {
  throw new Error('CommonJS consumer could not read validation rules');
}

console.log('cjs consumer ok');
