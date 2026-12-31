'use client';

import type { ComponentProps, MouseEvent } from 'react';
import Link from 'next/link';
import { usePieceHeadStart } from '@/hooks/usePieceHeadStart';
import { openPiece, isPlainTap, type PieceToOpen } from '@/lib/open-piece';

type Props = Omit<ComponentProps<typeof Link>, 'href' | 'onClick' | 'onPointerEnter' | 'onPointerLeave'> & {
  href: string;
  piece: PieceToOpen;
  /** The row sits in a side panel that closes on the tap (`onOpen`). */
  overPanel?: boolean;
  /** Runs on a plain tap, after the photo has left: closes the panel or pop-up. */
  onOpen?: () => void;
};

/**
 * A link that opens a piece with its photo growing into the page. Mark up its row:
 * `data-piece` on the row, `data-piece-photo` on the photo's box and
 * `data-piece-price` on the price as shown. A link that is the whole row carries
 * `data-piece` itself. Without a loaded photo it is an ordinary link.
 */
export default function PieceLink({ href, piece, overPanel, onOpen, ...link }: Props) {
  const headStart = usePieceHeadStart(href);
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const row = event.currentTarget.closest('[data-piece]');
    const frame = row?.querySelector<HTMLElement>('[data-piece-photo]');
    const price = row?.querySelector<HTMLElement>('[data-piece-price]');
    openPiece(event, piece, {
      frame,
      // A row can be swiped to another photo; that one leaves, not the first.
      photo: frame?.querySelector<HTMLImageElement>('img[data-showing]') ?? frame?.querySelector('img'),
      firstPhoto: Number(frame?.dataset.photoIndex ?? 0) === 0,
      // Mid-roll the changing digits are stacked in the page; a bar stands in.
      price: price && !price.querySelector('.rolling-price') ? price.textContent?.trim() : '',
      overPanel,
    });
    if (isPlainTap(event)) onOpen?.();
  };
  return <Link {...link} href={href} onClick={handleClick} {...headStart} />;
}
