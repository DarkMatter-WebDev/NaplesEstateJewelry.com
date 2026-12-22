import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasInternalDetails, parseCostInput, resolveInternalFields } from '@/lib/product-internal-notes';

const read = (rel: string) => readFileSync(path.join(__dirname, '..', '..', rel), 'utf8');

describe('internal notes + My cost (2026-12-21 (8))', () => {
  it('the box opens ticked only when the item already has a note or a cost', () => {
    expect(hasInternalDetails(null)).toBe(false);
    expect(hasInternalDetails({ internal_notes: null, cost_basis: null })).toBe(false);
    expect(hasInternalDetails({ internal_notes: '   ', cost_basis: null })).toBe(false);
    expect(hasInternalDetails({ internal_notes: 'Paid $340', cost_basis: null })).toBe(true);
    expect(hasInternalDetails({ internal_notes: null, cost_basis: 0 })).toBe(true);
  });

  it('reads a typed cost as dollars to the cent, blank or nonsense as no cost', () => {
    expect(parseCostInput('340')).toBe(340);
    expect(parseCostInput(' $1,250.505 ')).toBe(1250.51);
    expect(parseCostInput('0')).toBe(0);
    expect(parseCostInput('')).toBeNull();
    expect(parseCostInput('abc')).toBeNull();
    expect(parseCostInput('-5')).toBeNull();
  });

  it('Save writes both as typed when ticked and clears both when unticked', () => {
    const item = { internal_notes: 'From the J. M. lot', cost_basis: 340 };
    expect(resolveInternalFields(item, true)).toEqual({ internal_notes: 'From the J. M. lot', cost_basis: 340 });
    expect(resolveInternalFields(item, false)).toEqual({ internal_notes: null, cost_basis: null });
    expect(resolveInternalFields({ internal_notes: '  ', cost_basis: null }, true)).toEqual({ internal_notes: null, cost_basis: null });
  });

  it('the editor wires the box into Save, resets it per item, and a copy starts empty', () => {
    const shell = read('components/admin/AdminShell.tsx');
    expect(shell).toContain('resolveInternalFields(editing, internalBoxOpen)');
    expect(shell).toContain('const internalBoxOpen = internalBoxTicked ?? hasInternalDetails(editing);');
    expect(shell.match(/setInternalBoxTicked\(null\);/g)?.length).toBeGreaterThanOrEqual(4);
    // Both duplicate paths (row action + the open editor's Clone) start the copy empty.
    expect(shell.match(/A copy is a different piece[^\n]*\n\s*internal_notes: null,\n\s*cost_basis: null,/g)?.length).toBe(2);
    expect(shell).toContain('id="product-internal-notes"');
    expect(shell).toContain('id="product-cost-basis"');
  });

  it('both columns stay private: hidden from customer accounts and out of every channel feed', () => {
    const grants = readFileSync(path.join(__dirname, '..', '..', '..', '..', 'supabase', 'products-internal-columns-authenticated-2026-07.sql'), 'utf8');
    expect(grants).toMatch(/'cost_basis'[\s\S]*'internal_notes'/);
    for (const feed of ['lib/ebay/mapping.ts', 'lib/etsy/mapping.ts', 'lib/instagram/mapping.ts', 'lib/deepfield/payload.ts']) {
      const src = read(feed);
      expect(src, feed).toContain("'internal_notes'");
      expect(src, feed).toContain("'cost_basis'");
    }
  });
});
