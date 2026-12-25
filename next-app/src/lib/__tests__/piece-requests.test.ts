import { describe, expect, it } from 'vitest';
import {
  arrivalHeading, pieceMatches, wantFromProduct, wantKey, wantLabel, wantPhrase, type PieceRequestProduct,
} from '@/lib/piece-requests';

const piece = (over: Partial<PieceRequestProduct> = {}): PieceRequestProduct => ({
  title: 'Piece', title_es: null, chain_type: null, tags: [], tags_es: [], jewelry_type: 'Bracelet',
  category: 'Gold', metal_type: 'Gold', brand: null, ...over,
} as PieceRequestProduct);

describe('what a request looks for', () => {
  it('uses the link style, or the maker when there is one, or offers no closer choice', () => {
    const cuban = wantFromProduct(piece({ chain_type: 'Cuban link' }));
    expect(wantLabel(cuban.close!)).toBe('Gold Cuban link bracelets');
    expect(wantLabel(cuban.any)).toBe('Any gold bracelet');
    const tiffany = wantFromProduct(piece({ chain_type: 'Cuban link', brand: 'Tiffany & Co.' }));
    expect(tiffany.close).toMatchObject({ brand: 'Tiffany & Co.', link: null });
    expect(wantLabel(tiffany.close!)).toBe('Tiffany & Co. gold bracelets');
    expect(wantFromProduct(piece()).close).toBeNull();
    expect(wantFromProduct(piece({ chain_type: 'Other' })).close).toBeNull();
  });
  it('an unsorted piece asks for anything in that metal', () => {
    const { any } = wantFromProduct(piece({ jewelry_type: 'Other', title: 'Thing' }));
    expect(any.type).toBeNull();
    expect(wantLabel(any)).toBe('Any gold piece');
    expect(pieceMatches(any, piece({ jewelry_type: 'Ring' }))).toBe(true);
    expect(pieceMatches(any, piece({ category: 'Silver', metal_type: 'Silver' }))).toBe(false);
  });
});

describe('which new pieces match', () => {
  const { any, close } = wantFromProduct(piece({ chain_type: 'Cuban link' }));
  it('needs the same kind of piece and metal', () => {
    expect(pieceMatches(any, piece({ chain_type: 'Tennis' }))).toBe(true);
    expect(pieceMatches(any, piece({ jewelry_type: 'Necklace' }))).toBe(false);
    expect(pieceMatches(any, piece({ metal_type: 'Silver', category: 'Silver' }))).toBe(false);
  });
  it('a close request also needs the style, however it was typed', () => {
    expect(pieceMatches(close!, piece({ chain_type: 'Cuban Link' }))).toBe(true);
    expect(pieceMatches(close!, piece({ chain_type: 'Figaro link' }))).toBe(false);
    expect(pieceMatches(close!, piece())).toBe(false);
    const gorham = wantFromProduct(piece({ jewelry_type: 'Spoon', category: 'Silver', metal_type: 'Silver', brand: 'Gorham' })).close!;
    expect(pieceMatches(gorham, piece({ jewelry_type: 'Berry Spoon', category: 'Silver', metal_type: 'Silver', brand: 'gorham' }))).toBe(true);
    expect(pieceMatches(gorham, piece({ jewelry_type: 'Spoon', category: 'Silver', metal_type: 'Silver', brand: 'Whiting' }))).toBe(false);
  });
  it('a napkin ring is not a ring, and a spoon request is not narrowed the other way', () => {
    const ring = wantFromProduct(piece({ jewelry_type: 'Ring' })).any;
    expect(pieceMatches(ring, piece({ jewelry_type: 'Napkin Ring' }))).toBe(false);
    const berry = wantFromProduct(piece({ jewelry_type: 'Berry Spoon' })).any;
    expect(pieceMatches(berry, piece({ jewelry_type: 'Spoon' }))).toBe(false);
  });
  it('asking twice for the same thing is one request', () => {
    expect(wantKey(close!)).toBe(wantKey(wantFromProduct(piece({ chain_type: 'cuban' })).close!));
    expect(wantKey(close!)).not.toBe(wantKey(any));
  });
});

describe('the words', () => {
  it('headline says what came in, in both languages', () => {
    expect(arrivalHeading(piece())).toBe('A gold bracelet just came in');
    expect(arrivalHeading(piece(), 'es')).toBe('Acaba de llegar una pulsera de oro');
    expect(arrivalHeading(piece({ jewelry_type: 'Earrings' }))).toBe('A pair of gold earrings just came in');
    expect(arrivalHeading(piece({ jewelry_type: 'Earrings' }), 'es')).toBe('Acaban de llegar unos aretes de oro');
    expect(arrivalHeading(piece({ jewelry_type: 'Olive Fork', metal_type: 'Other' }))).toBe('An olive fork just came in');
  });
  it('plurals and Spanish choices read properly', () => {
    const label = (type: string, brand = 'Gorham') => wantLabel(wantFromProduct(piece({ jewelry_type: type, brand })).close!);
    expect(label('Brooch')).toBe('Gorham gold brooches');
    expect(label('Knife')).toBe('Gorham gold knives');
    expect(label('Cufflinks')).toBe('Gorham gold cufflinks');
    const cuban = wantFromProduct(piece({ chain_type: 'Cuban link' }));
    expect(wantLabel(cuban.any, 'es')).toBe('Cualquier pulsera de oro');
    expect(wantLabel(cuban.close!, 'es')).toBe('Pulseras de oro tipo cubano');
    expect(wantPhrase(cuban.close!)).toBe('a gold Cuban link bracelet');
    expect(wantPhrase(cuban.close!, 'es')).toBe('una pulsera de oro tipo cubano');
  });
});
