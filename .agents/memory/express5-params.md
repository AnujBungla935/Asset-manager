---
name: Express 5 route params TypeScript type
description: req.params values are typed as string | string[] in Express 5, causing TS2345 errors with parseInt.
---

In Express 5 with its bundled types, `req.params` values have type `string | string[]` (ParamsDictionary). Passing them directly to `parseInt()` causes:
  `TS2345: Argument of type 'string | string[]' is not assignable to parameter of type 'string'`

**Rule:** Always wrap with `String()` before parseInt: `parseInt(String(req.params.id))`.

**Why:** Express 5 updated the ParamsDictionary type to allow array values for multi-value params.

**How to apply:** Any new route handler with `req.params.id` or similar — wrap with String() first.
