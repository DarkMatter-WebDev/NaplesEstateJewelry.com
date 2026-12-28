'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { COMPUTER_QUERY, CONTACT_DIRECT_ATTR, contactKind, isPhoneOrTablet, type ContactKind } from '@/lib/contact-box';
import type { ContactBoxProps } from '@/components/cta/ContactBox';

const loadBox = () => import('@/components/cta/ContactBox');

/**
 * One listener for every call, text and email link to the shop, present and
 * future: on a computer it opens the contact box instead of an app. Rules:
 * `lib/contact-box.ts`. Capture phase, and it never stops the event, so Google
 * Ads still counts the click (`ads-tracking-browser.ts`) and menus still close.
 * The box is downloaded only when a contact link is pointed at or clicked.
 */
export default function ComputerContactLinks({ isEs, hours }: { isEs: boolean; hours: string }) {
  const [target, setTarget] = useState<{ kind: ContactKind; href: string } | null>(null);
  const [Box, setBox] = useState<ComponentType<ContactBoxProps> | null>(null);

  useEffect(() => {
    const find = (event: Event) => {
      if (!(event.target instanceof Element)) return null;
      const anchor = event.target.closest('a[href]');
      const href = anchor?.getAttribute('href') ?? '';
      const kind = anchor?.hasAttribute(CONTACT_DIRECT_ATTR) ? null : contactKind(href);
      if (!kind || /^\/(es\/)?admin(\/|$)/.test(window.location.pathname)) return null;
      if (!window.matchMedia(COMPUTER_QUERY).matches || isPhoneOrTablet(navigator.userAgent, navigator.maxTouchPoints)) return null;
      return { kind, href };
    };
    const onOver = (event: Event) => {
      if (find(event)) void loadBox().catch(() => undefined);
    };
    const onClick = (event: Event) => {
      const found = find(event);
      if (!found) return;
      event.preventDefault();
      loadBox().then((module) => {
        setBox(() => module.default);
        setTarget(found);
      }).catch(() => {
        // The box could not be downloaded: do what the link always did.
        window.location.href = found.href;
      });
    };
    document.addEventListener('pointerover', onOver, { capture: true, passive: true });
    document.addEventListener('click', onClick, { capture: true });
    return () => {
      document.removeEventListener('pointerover', onOver, { capture: true });
      document.removeEventListener('click', onClick, { capture: true });
    };
  }, []);

  return Box && target ? <Box {...target} isEs={isEs} hours={hours} onClose={() => setTarget(null)} /> : null;
}
