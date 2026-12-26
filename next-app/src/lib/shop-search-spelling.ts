import { SHOP_SEARCH_JOINING_WORDS, shopSearchWords, withSingulars } from '@/lib/shop-filter-state';

// Forgiving search (owner, 2026-12-26, search spelling mockup 1 → "Build it as shown").
//
// Only a word that finds NOTHING in the shop (not whole, not as the start of a
// word) is looked at, so a correct search never changes. It becomes the closest
// word from our own listings. ⛔ Never guess at anything with a number in it
// (karat, size, item number) or at a short word, and never turn a real word we
// simply have no piece for into another one ("opal" is not a typo of "oval").

/** Common misspellings too far from the real word for the letter count below. */
const KNOWN_MISSPELLINGS: Record<string, string> = {
  neckless: 'necklace', necklesses: 'necklace', necklis: 'necklace', neckles: 'necklace',
  braslet: 'bracelet', broch: 'brooch', brooche: 'brooch', broach: 'brooch',
  jewlry: 'jewelry', jewellery: 'jewelry', jewlery: 'jewelry', juelry: 'jewelry',
  saffire: 'sapphire', safire: 'sapphire', emrald: 'emerald', perl: 'pearl', perls: 'pearl',
  dimand: 'diamond', dimon: 'diamond', wach: 'watch', cartea: 'cartier', roleks: 'rolex',
};

/** Real words shoppers use. With no such piece in the shop the honest answer is "nothing". */
const REAL_WORDS = new Set((
  'agate alexandrite amber amethyst ametrine aquamarine beryl bloodstone carnelian chalcedony citrine coral cz diamond diamonds emerald enamel garnet ' +
  'hematite iolite ivory jade jasper jet kunzite lapis malachite moissanite moonstone morganite obsidian onyx opal pearl peridot quartz rhodolite ' +
  'ruby rubies sapphire spinel sunstone tanzanite topaz tourmaline turquoise zircon zirconia abalone ' +
  'platinum palladium titanium tungsten brass bronze copper pewter stainless steel rhodium vermeil nickel ' +
  'ring band bangle bracelet necklace choker pendant charm locket chain anklet earring stud hoop drop dangle brooch pin cufflink tie clip watch clock ' +
  'coin medal cross crucifix rosary star heart cameo signet wedding engagement eternity solitaire halo cluster tennis bridal set ' +
  'round oval princess cushion marquise pear baguette trillion asscher radiant briolette cabochon rope curb cuban figaro franco herringbone ' +
  'omega byzantine wheat mariner anchor box cable rolo paperclip snake bead beaded ' +
  'white yellow rose green blue black pink purple brown orange red clear antique vintage estate modern retro deco nouveau victorian georgian edwardian ' +
  'tiffany cartier bulgari bvlgari gucci hermes chanel dior versace fendi prada rolex omega tudor breitling patek philippe audemars piguet tag heuer seiko ' +
  'citizen bulova hamilton longines movado cassis tissot yurman lagos hardy pandora swarovski mikimoto graff winston boucheron chopard buccellati ' +
  'webb verdura kieselstein ippolita konstantino jensen silpada brighton roberto elsa peretti picasso schlumberger ' +
  'platino paladio acero cobre bronce anillo aretes pendientes pulsera collar cadena dije broche reloj moneda cruz corazon esmeralda rubi zafiro ' +
  'crown horse turtle dolphin fish shell elephant skull flower butterfly angel initial name letter cheap gift mens women ladies baby kids small large ' +
  'medium heavy light thick thin long short plain hollow solid twist braid plated filled scrap strap bullion eagle maple dollar morgan peace sovereign ' +
  'krugerrand flatware spoon tray bowl lamp painting crystal waterford compass sailboat palm lobster seahorse starfish octopus claddagh celtic navajo ' +
  'italy italian french greek buddha saint medallion wallet purse belt buckle hair barrette tiara parts repair appraisal sell trade shipping contact hours ' +
  'perla diamante opalo jade granate amatista topacio turquesa boda compromiso'
).split(' '));

/** Letters added, dropped, changed or swapped with a neighbour; stops counting past `limit`. */
function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const changed = a[i - 1] === b[j - 1] ? 0 : 1;
      let cost = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + changed);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2] + 1);
      current.push(cost);
    }
    if (Math.min(...current) > limit) return limit + 1;
    before = previous;
    previous = current;
  }
  return previous[b.length];
}

/** Two neighbouring letters swapped, nothing else: "rign" / "ring". */
function isSwap(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const at = [...a].findIndex((letter, index) => letter !== b[index]);
  return at >= 0 && a[at] === b[at + 1] && a[at + 1] === b[at] && a.slice(at + 2) === b.slice(at + 2);
}

/**
 * The search as the shopper meant it ("neckless" -> "necklace"), or null when
 * nothing needed fixing or some word has no close match in `texts`.
 */
export function correctShopSearch(texts: string[], query: string): string | null {
  // plain word -> how the listing writes it (accents kept) and in how many listings
  const known = new Map<string, { shown: string; count: number }>();
  for (const text of texts) {
    const seen = new Set<string>();
    for (const shown of text.toLowerCase().match(/[\p{L}\p{M}'\u2019]+/gu) ?? []) {
      const word = shopSearchWords(shown)[0];
      if (!word || seen.has(word)) continue;
      seen.add(word);
      const entry = known.get(word);
      if (entry) entry.count += 1;
      else known.set(word, { shown, count: 1 });
    }
  }
  // Same rule as matchShopSearch: whole word, plural, or the start of a word.
  const everyWord = new Set(texts.flatMap(shopSearchWords).flatMap(withSingulars));
  const found = (word: string) => withSingulars(word).some((form) => everyWord.has(form))
    || [...everyWord].some((candidate) => candidate.startsWith(word));

  let changed = false;
  let gaveUp = false;
  const corrected = query.replace(/[\p{L}\p{M}\p{N}'\u2019.]+/gu, (typed) => {
    const word = shopSearchWords(typed).join('');
    if (!word || SHOP_SEARCH_JOINING_WORDS.has(word) || found(word)) return typed;
    const better = closestWord(word, known);
    if (better) changed = true;
    else gaveUp = true;
    return better ?? typed;
  });
  return changed && !gaveUp ? corrected : null;
}

function closestWord(word: string, known: Map<string, { shown: string; count: number }>): string | null {
  if (/\d/.test(word) || withSingulars(word).some((form) => REAL_WORDS.has(form))) return null;
  for (const form of withSingulars(word)) {
    const target = KNOWN_MISSPELLINGS[form];
    if (!target) continue;
    const match = known.get(target) ?? known.get(`${target}s`) ?? known.get(`${target}es`);
    if (match) return match.shown;
  }
  if (word.length < 4) return null;

  const limit = word.length >= 8 ? 2 : 1;
  let best: { shown: string; distance: number; count: number } | null = null;
  for (const [candidate, { shown, count }] of known) {
    // The first letter is almost never the wrong one, and holding it rules out most bad guesses.
    if (candidate.length < 4 || candidate[0] !== word[0]) continue;
    // Four letters are too few to guess at, except two swapped ones.
    const distance = word.length === 4 ? (isSwap(word, candidate) ? 1 : 2) : editDistance(word, candidate, limit);
    if (distance > limit) continue;
    if (!best || distance < best.distance || (distance === best.distance && count > best.count)) {
      best = { shown, distance, count };
    }
  }
  return best?.shown ?? null;
}
