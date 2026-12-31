import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
import { labelFromAddress } from '@/lib/order-labels-server';

// Owner, 2026-12-31: the return address must not say there is jewelry in the box.
describe('the return address on a shipping label', () => {
  it('names no jewelry business, in any field', () => {
    const from = labelFromAddress();
    expect(JSON.stringify(from)).not.toMatch(/jewel|estate|antique|gold/i);
    expect(from).toMatchObject({ company: 'NEJ', street1: '6240 Shirley St', street2: 'Ste 104', city: 'Naples', state: 'FL', country: 'US' });
  });
});
