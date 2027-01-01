// The shop's list rows, laid out like an eBay search page (owner, 2026-12-31, shop
// rows mockup 3, "Build a3"): photo left, words right, no card around them.
// The cart button's own size is in app/larger-text.css with the other buttons.
export const SHOP_LIST_ROW_CSS = `
  .shop-product-list {
    display: flex;
    flex-direction: column;
  }
  .shop-list-row {
    display: flex;
    align-items: flex-start;
    gap: 0.875rem;
    padding: 0.6rem 0;
    background: #ffffff;
    font-family: var(--font-label);
  }
  .shop-list-photo {
    flex: none;
    width: 8.5rem;
    max-width: 38%;
  }
  .shop-list-frame {
    position: relative;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 14px;
  }
  .shop-list-thumb {
    position: absolute;
    inset: 0;
    display: block;
  }
  /* A light tint, so a photo on white still reads as a square on a white page. */
  .shop-list-thumb::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(80, 64, 10, 0.055);
    pointer-events: none;
  }
  .shop-list-thumb-placeholder {
    position: absolute;
    inset: 0;
    margin: auto;
    color: rgba(115, 92, 0, 0.35);
    font-size: 1.6rem;
  }
  .shop-list-heart {
    position: absolute;
    top: 0.4rem;
    right: 0.4rem;
    z-index: 2;
  }
  .shop-list-status {
    position: absolute;
    top: 0.5rem;
    left: 0.5rem;
    z-index: 2;
    padding: 0.2rem 0.5rem;
    border-radius: 5px;
    background: linear-gradient(135deg, #e2bd48, #c99a17);
    color: #1a1c1c;
    font-size: 0.8125rem;
    font-weight: 600;
    line-height: 1.2;
  }
  .shop-list-status[data-sold] {
    background: #1f2321;
    color: #ffffff;
  }
  .shop-list-status[data-pending] {
    background: #8a5a00;
    color: #ffffff;
  }
  .shop-list-arrow {
    display: none;
  }
  .shop-list-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    height: 1.1rem;
  }
  .shop-list-dots span {
    width: 6px;
    height: 6px;
    border: 1px solid #8d8468;
    border-radius: 50%;
  }
  .shop-list-dots span[data-size='medium'] { transform: scale(0.8); }
  .shop-list-dots span[data-size='small'] { transform: scale(0.6); }
  .shop-list-dots span[data-active] {
    border-color: var(--color-primary);
    background: var(--color-primary);
  }
  .shop-list-main {
    flex: 1;
    min-width: 0;
    line-height: 1.32;
    color: #625c4b;
    font-size: 0.875rem;
  }
  .shop-list-title-link {
    text-decoration: none;
  }
  .shop-list-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    color: var(--color-on-surface);
    font-family: var(--font-label);
    font-size: 1rem;
    font-weight: 500;
    line-height: 1.28;
    text-wrap: pretty;
  }
  /* Every spec has a dot in front of it, and the left edge of the block is cut off by
     exactly that much. So a dot only shows between two specs on the same line: never
     at the start or the end of a line, however the specs wrap. */
  .shop-list-specs {
    margin-top: 0.2rem;
    margin-left: -0.58em;
    font-size: 0.84375rem;
    text-wrap: balance;
    clip-path: inset(-0.25em -0.25em -0.25em 0.58em);
  }
  .shop-list-specs span {
    display: inline-block;
    white-space: nowrap;
  }
  .shop-list-specs span::before {
    content: '·';
    display: inline-block;
    width: 0.58em;
  }
  .shop-list-buy {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem 0.4rem;
    margin: 0.2rem 0;
  }
  .shop-list-price-value {
    color: var(--color-on-surface);
    font-size: 1.3125rem;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    line-height: 1.32;
  }
  .shop-list-shipping {
    color: var(--color-on-surface);
  }
  @media (max-width: 640px) {
    .shop-list-specs .shop-list-wide {
      display: none;
    }
  }
  @media (hover: hover) {
    .shop-list-title-link:hover .shop-list-title {
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 3px;
    }
    .shop-list-arrow {
      position: absolute;
      top: 50%;
      z-index: 2;
      display: grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      margin-top: -1rem;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.92);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
      color: var(--color-primary);
      cursor: pointer;
      font-size: 1.1rem;
      opacity: 0;
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .shop-list-arrow.is-previous { left: 0.4rem; }
    .shop-list-arrow.is-next { right: 0.4rem; }
    .shop-list-frame:hover .shop-list-arrow,
    .shop-list-arrow:focus-visible {
      opacity: 1;
    }
    .shop-list-arrow:hover { transform: scale(1.08); }
    .shop-list-arrow:active { transform: scale(0.94); }
  }
  @media (min-width: 641px) {
    .shop-list-row {
      gap: 1.375rem;
      padding: 0.75rem 0;
      border-top: 1px solid #eae7dc;
    }
    .shop-list-photo {
      width: 12.5rem;
    }
    .shop-list-main {
      font-size: 0.9375rem;
    }
    .shop-list-title {
      font-size: 1.25rem;
    }
    .shop-list-specs {
      margin-block: 0.3rem;
      font-size: 0.9375rem;
    }
    .shop-list-buy {
      justify-content: flex-start;
      gap: 0.4rem 1.6rem;
    }
    .shop-list-price-value {
      font-size: 1.625rem;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .shop-list-arrow,
    .shop-list-thumb img {
      transition: none;
    }
  }
`;
