import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const read = (...parts: string[]) => readFileSync(join(process.cwd(), 'src', ...parts), 'utf8');
const TITLE = 'text-xl md:text-[1.75rem] md:text-balance font-bold leading-tight';

// Owner, 2026-12-28 (title sizes mockup, C): 28px and even lines from 768px up, phones unchanged.
it('the item title and its copy in the photo opening are the same size', () => {
  expect(read('app', '[locale]', 'shop', '[id]', 'product-page.tsx')).toContain(`className="${TITLE}"`);
  expect(read('lib', 'photo-opening.ts')).toContain(`'${TITLE}'`);
});
