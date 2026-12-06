import { createValidation, required } from 'antd-form-rules-lib';

const validation = createValidation({ username: [required()] });
validation.get('username');

// @ts-expect-error Consumer types must reject unknown validation fields.
validation.get('missing');
