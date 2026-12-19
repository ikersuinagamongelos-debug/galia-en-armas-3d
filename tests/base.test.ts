import { expect, test } from 'vitest';
import { relieve } from '../src/gen/relieve';
test('la misma semilla da el mismo relieve y otra semilla da otro', () => {
  expect(relieve(5)).toEqual(relieve(5));
  expect(relieve(5)).not.toEqual(relieve(6));
});
