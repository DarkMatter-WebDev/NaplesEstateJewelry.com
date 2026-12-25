'use client';

import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { travelBackToShop, wasOpenedFromShop } from '@/lib/photo-travel';
import { requestShopReturn } from '@/lib/shop-return';

interface Props {
  children: ReactNode;
  className?: string;
  href: string;
  shopHref: string;
  productId: string;
  style?: CSSProperties;
}

export default function ProductBackLink({
  children,
  className,
  href,
  shopHref,
  productId,
  style,
}: Props) {
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) {
      return;
    }

    // "Back to Orders" / "Back to Admin" go where they say.
    const returnHref = href.split('?')[0] === shopHref ? requestShopReturn(shopHref) : null;
    if (!returnHref) return;

    event.preventDefault();
    // Straight from the list: step back to it. The browser still has it, so there is
    // no loading screen, and the photo can shrink back into its card.
    if (wasOpenedFromShop(returnHref)) {
      travelBackToShop(productId, () => router.back());
      return;
    }
    router.push(returnHref, { scroll: false });
  };

  return (
    <Link href={href} onClick={handleClick} className={className} style={style}>
      {children}
    </Link>
  );
}
