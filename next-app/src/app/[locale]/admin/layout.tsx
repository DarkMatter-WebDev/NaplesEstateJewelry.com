import type { ReactNode } from 'react';

/**
 * Marks every admin screen for `app/larger-text.css`, which enlarges the
 * CUSTOMER pages only (2026-12-27): with this marker in the page, admin keeps
 * its own sizes, including windows opened over it. `display: contents`, so the
 * wrapper takes no part in any admin layout.
 */
export default function AdminTextLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-text="" style={{ display: 'contents' }}>
      {children}
    </div>
  );
}
