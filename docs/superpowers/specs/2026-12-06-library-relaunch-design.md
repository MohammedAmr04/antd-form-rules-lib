# Ant Design form rules library: relaunch design

## Intent

Make this package a trustworthy, small TypeScript companion for teams using Ant Design forms. Its useful job is to keep reusable field policies typed and close to Ant Design's native `Rule[]` API. It does not replace Ant Design validation or introduce a second form state system.

## Current state

- Version 1.0.5 has opaque executable code in `init` and `jest.config.js`; `build` runs `init`, and Jest loads its config. Treat this as a release blocker.
- `ValidationConfig` only accepts five generic field names, `customRules` is unused, and module-level configuration is shared across forms and server requests.
- Rule factories exist, but tests mostly assert object shapes. There is no test of a real `Form.Item`, cross-field revalidation, or the package as a consumer imports it.
- The source only declares Ant Design 5 as a peer. Ant Design 6 is current, and `Form.Item` already supports rules, dependencies, and message templates.

## Product scope and audience

Frontend developers maintaining several Ant Design forms in a React and TypeScript app. A user should be able to define named rule sets once, get type-checked keys and fresh rule arrays, add rules for one field, and use the result directly in `Form.Item`.

## Chosen approach

1. Ship a narrow **1.0.6 security repair** preserving the 1.x public API. Remove the opaque code and restore a clean, reproducible build before any test, build, or publish command is run.
2. Ship a **2.0.0 API redesign** with a local `createValidation(config)` factory. The factory accepts arbitrary named rule sets and exposes `get(key, extraRules?)`. It stores no mutable module-level configuration. Native Ant Design `Rule`, including rule functions, remains the interoperability boundary.
3. Keep simple rule creators for migration and convenience. Add one cross-field helper, `matchesField(fieldName, message?)`, that returns an Ant Design rule function. Document `Form.Item.dependencies`; a validator cannot register its own dependent field.

Alternatives considered: only retaining the current global API leaves the main type and SSR issues unresolved; building a new schema validator duplicates Ant Design and increases maintenance cost. The chosen API stays small and works with native rules.

## API contract for 2.0.0

```ts
import { createValidation, email, matchesField, required } from 'antd-form-rules-lib';

const validation = createValidation({
  email: [required(), email()],
  confirmation: [required(), matchesField('password')],
});

validation.get('email');
validation.get('email', [{ max: 254 }]);
// validation.get('unknown') is a TypeScript error.
```

- `createValidation<const T extends Record<string, readonly Rule[]>>(config: T)` returns an object with `get<K extends keyof T>(key: K, extraRules?: readonly Rule[]): Rule[]`.
- `get` returns a new array, preserves rule order, and throws a clear error for an unknown key at runtime.
- `matchesField(fieldName: NonNullable<FormItemProps['name']>, message?: string): Rule` returns a rule function that compares to the current form value. The helper itself does not make a field required.
- Existing `required`, `email`, `url`, `minLength`, `maxLength`, `numberRange`, `pattern`, and `strongPassword` remain available. `numberRange` is documented for numeric values such as `InputNumber`. `strongPassword` is documented as a client-side policy example, not a security guarantee.
- Remove `FieldType`, `FieldKey`, `ValidationConfig`, `configValidation`, `getValidation`, and the old `confirmPassword(form, ...)` in 2.0.0 with a migration guide.

## Constraints

- Security cleanup precedes running any repository script or publishing.
- A security patch must not silently redesign the 1.x API.
- Support Ant Design 5 and 6 only after both combinations pass consumer and form integration tests; otherwise document the tested major version rather than widening the peer range.
- Keep runtime dependencies at zero. Ant Design remains a peer dependency. Use public Ant Design types where available and verify the type import in both supported majors.
- Keep examples in English for broad accessibility; add an Arabic example or translation later if maintainers want it.
- Do not add a schema language, React hooks, global locale state, or a custom form component in 2.0.0.

## Success criteria

- Clean source and released tarball contain only intended code; no opaque runtime behavior or outbound requests during tests and build.
- Unit tests cover behavior and edge cases; integration tests exercise actual `Form.Item` validation, dependencies, and messages.
- Consumer fixtures import both ESM and CommonJS output and types; peer compatibility is tested.
- README examples compile and run; a frontend developer can use the library in two realistic forms without modifying library internals.
- CI blocks publication unless tests, typecheck, build, tarball inspection, and a security review pass.

## References

- [Ant Design Form API](https://ant.design/components/form/)
- [Ant Design 5 to 6 migration](https://ant.design/docs/react/migration-v6/)
- [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
