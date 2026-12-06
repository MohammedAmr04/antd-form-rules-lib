/** @jest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Form, Input } from 'antd';
import { matchesField } from '../src/rules/matchesField';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
});

function PasswordForm() {
  return (
    <Form>
      <Form.Item name="password">
        <Input data-testid="password" />
      </Form.Item>
      <Form.Item
        name="confirmation"
        dependencies={['password']}
        rules={[matchesField('password')]}
      >
        <Input data-testid="confirmation" />
      </Form.Item>
    </Form>
  );
}

describe('cross-field validation in Ant Design Form', () => {
  it('revalidates confirmation when its dependency changes', async () => {
    render(<PasswordForm />);

    fireEvent.change(screen.getByTestId('password'), { target: { value: 'secret' } });
    fireEvent.change(screen.getByTestId('confirmation'), { target: { value: 'secret' } });

    await waitFor(() => expect(screen.queryByText('Values do not match')).toBeNull());

    fireEvent.change(screen.getByTestId('password'), { target: { value: 'changed' } });

    await waitFor(() => expect(screen.getByText('Values do not match')).toBeTruthy());
  });
});
