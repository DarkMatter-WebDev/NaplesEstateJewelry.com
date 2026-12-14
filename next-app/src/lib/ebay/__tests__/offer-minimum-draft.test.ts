import { describe, expect, it } from 'vitest';
import {
  computeOfferMinimum,
  offerMinimumChanged,
  offerMinimumDraftFrom,
  offerMinimumSettingsFromDraft,
  type OfferMinimumSettings,
} from '../best-offer';

// The "Minimum offer" box's typed state (shared by the eBay drawer section and
// the bulk "Review before submitting to eBay" window, 2026-12-13). The review
// window saves a minimum on Submit only when offerMinimumChanged says so.

const saved = (settings: OfferMinimumSettings) => computeOfferMinimum(settings, 7500, true);
const none: OfferMinimumSettings = { mode: null, offAmount: null, offPercent: null, fixed: null };

describe('offer minimum draft', () => {
  it('round-trips saved settings through the typed draft', () => {
    const settings: OfferMinimumSettings = { mode: 'off_percent', offAmount: 200, offPercent: 10, fixed: null };
    expect(offerMinimumSettingsFromDraft(offerMinimumDraftFrom(settings))).toEqual(settings);
    expect(offerMinimumDraftFrom(undefined)).toEqual({ mode: null, off_amount: '', off_percent: '', fixed: '' });
  });

  it('treats blank, zero and non-numbers as no value', () => {
    const draft = { mode: 'fixed' as const, off_amount: ' ', off_percent: '0', fixed: 'abc' };
    expect(offerMinimumSettingsFromDraft(draft)).toEqual({ mode: 'fixed', offAmount: null, offPercent: null, fixed: null });
  });
});

describe('offerMinimumChanged', () => {
  it('is false when nothing was typed and nothing is saved', () => {
    expect(offerMinimumChanged(offerMinimumDraftFrom(undefined), undefined)).toBe(false);
    expect(offerMinimumChanged(offerMinimumDraftFrom(undefined), saved(none))).toBe(false);
  });

  it('is false when the draft still shows the saved minimum', () => {
    const settings: OfferMinimumSettings = { mode: 'off_percent', offAmount: null, offPercent: 10, fixed: null };
    expect(offerMinimumChanged(offerMinimumDraftFrom(settings), saved(settings))).toBe(false);
  });

  it('only compares the chosen kind’s number', () => {
    const settings: OfferMinimumSettings = { mode: 'off_percent', offAmount: 100, offPercent: 10, fixed: null };
    const draft = { ...offerMinimumDraftFrom(settings), off_amount: '300' };
    expect(offerMinimumChanged(draft, saved(settings))).toBe(false);
  });

  it('is true for a new kind, a new number, or clearing the minimum', () => {
    const settings: OfferMinimumSettings = { mode: 'off_percent', offAmount: null, offPercent: 10, fixed: null };
    const draft = offerMinimumDraftFrom(settings);
    expect(offerMinimumChanged({ ...draft, off_percent: '15' }, saved(settings))).toBe(true);
    expect(offerMinimumChanged({ ...draft, mode: 'fixed', fixed: '6000' }, saved(settings))).toBe(true);
    expect(offerMinimumChanged({ ...draft, mode: null }, saved(settings))).toBe(true);
    expect(offerMinimumChanged({ ...offerMinimumDraftFrom(undefined), mode: 'fixed', fixed: '6000' }, undefined)).toBe(true);
  });
});
