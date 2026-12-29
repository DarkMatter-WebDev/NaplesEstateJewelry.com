/**
 * Where the Share box on a product page sends a shopper (owner, 2026-12-28,
 * share mockup 1). Plain links only: no outside script, nothing tracked.
 * There is no Instagram link because Instagram gives websites none; the box's
 * QR code opens the piece on a phone, whose own share menu has it.
 */
export type ShareTarget = 'email' | 'facebook' | 'pinterest' | 'whatsapp';

export function shareHref(target: ShareTarget, piece: { url: string; title: string; photo?: string }): string {
  const url = encodeURIComponent(piece.url);
  const title = encodeURIComponent(piece.title);
  switch (target) {
    case 'email':
      return `mailto:?subject=${title}&body=${title}%0D%0A${url}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    case 'pinterest':
      return `https://www.pinterest.com/pin/create/button/?url=${url}${piece.photo ? `&media=${encodeURIComponent(piece.photo)}` : ''}&description=${title}`;
    case 'whatsapp':
      return `https://wa.me/?text=${title}%0A${url}`;
  }
}
