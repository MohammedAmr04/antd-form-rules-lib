import type { RuleObject } from 'antd/es/form';
import { createValidation } from '../../src/core/createValidation';

const validation = createValidation({
  username: [{ required: true } satisfies RuleObject],
  workEmail: [{ type: 'email' } satisfies RuleObject],
});

validation.get('username');
validation.get('workEmail', [{ max: 254 } satisfies RuleObject]);

// @ts-expect-error Unknown fields must be rejected at compile time.
validation.get('missing');
