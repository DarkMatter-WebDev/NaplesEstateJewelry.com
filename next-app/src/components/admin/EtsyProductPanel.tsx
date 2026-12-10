'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { cumulativeImageProgress } from '@/lib/etsy/progress';
import EtsyCategoryDropdown, { type EtsyCategoryLeaf } from './EtsyCategoryDropdown';
import { FIELD_LABEL, PencilButton, useProductFieldEditor, type EditorKey } from './ProductFieldInlineEditor';
import { AppIcon } from '@/components/AppIcon';
import type { ProductFieldEditPatch, ReviewProductFields } from '@/lib/product-field-edits';

interface PreflightCheck {
  check: string;
  ok: boolean;
  message?: string;
  value?: number | string | null;
}

interface MappedPayload {
  title: string;
  tags: string[];
  materials: string[];
  taxonomyPath: string | null;
  taxonomyIsOverride: boolean;
  taxonomyIsApproximate: boolean;
  whenMade: string;
  whenMadeUsedFallback: boolean;
  price: number | null;
  priceBeforeMarkup: number | null;
  /** Sold item: `price` is the recorded sale price (no markup); `priceBeforeMarkup` the site price at that sale, if known. */
  priceLocked?: boolean;
  soldChannel?: 'ebay' | 'etsy' | null;
  quantity: number;
  sku: string;
  images: { sourceUrl: string; rank: number }[];
}

interface PreviewResponse {
  eligible: boolean;
  preflight: PreflightCheck[];
  payload: MappedPayload;
  /** Normalized jewelry type (e.g. "Bracelet", "Ring") — authoritative signal for which structured-property row to show, rather than pattern-matching taxonomyPath text. */
  productType: string | null;
  /** Structured properties that auto-push on sync, shown in the dry-run for review. Either value is null when there's nothing to push for this product. */
  structuredProperties?: { length: string | null; ringSize: string | null };
  /** Raw owner-supplied custom tags (not the merged set in payload.tags) — prefills the editable "Additional tags" field. */
  extraTags?: string[];
  /** The stored product values behind the editable rows — prefills the pencil editors. */
  productFields?: ReviewProductFields;
}

interface EtsyListingSummary {
  etsy_listing_id: number | null;
  sync_state: string;
  listing_state: string | null;
  last_error: string | null;
  last_synced_at: string | null;
}

interface SyncStepResult {
  done: boolean;
  syncState: string;
  progress?: { step: string; uploaded?: number; total?: number };
  listingId?: number;
  listingUrl?: string;
  warnings?: string[];
  error?: { code: string; message: string };
}

const STATE_LABELS: Record<string, string> = {
  pending: 'Not listed',
  draft_created: 'Draft on Etsy',
  images_synced: 'Draft on Etsy',
  inventory_synced: 'Draft on Etsy',
  draft_review: 'Draft on Etsy — needs review',
  active: 'Active on Etsy',
  // Matches the product table's wording — this is content drift, never price.
  out_of_date: 'Content stale on Etsy',
  delisted: 'Delisted',
  error: 'Error',
};

// "View on Etsy" points at the owner's shop-manager listing views, not the
// public etsy.com/listing/<id> URL — a draft isn't publicly viewable there,
// and the owner prefers landing on their own management list. Active listings
// → the default listings view; anything else (draft/inactive/unknown) → the
// draft filter.
const ETSY_MANAGE_ACTIVE_URL = 'https://www.etsy.com/your/shops/me/tools/listings?ref=seller-platform-mcnav';
const ETSY_MANAGE_DRAFT_URL = 'https://www.etsy.com/your/shops/me/tools/listings?ref=seller-platform-mcnav&state=draft&sort=update_date';

/** Self-contained Etsy drawer section: its own fetch, its own sync loop — mirrors the AI section's pattern (own state, own round trip, independent of the form's Save). */
export default function EtsyProductPanel({
  productId,
  onSynced,
  onProductEdited,
}: {
  productId: string;
  /** Called after an action that can change this listing's sync state, so the
   *  parent admin table can refresh its status chips (see AdminShell). */
  onSynced?: () => void;
  /** A pencil edit saved product fields (quantity, length, metal…) — the host
   *  merges the patch so its own copy (the open editor form, a header) is not stale. */
  onProductEdited?: (productId: string, patch: ProductFieldEditPatch) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [listing, setListing] = useState<EtsyListingSummary | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [progress, setProgress] = useState<SyncStepResult['progress'] | null>(null);
  const [busyAction, setBusyAction] = useState<'delist' | 'reactivate' | 'check-status' | null>(null);
  const [pushingPrice, setPushingPrice] = useState(false);
  // Editable custom tags. null = "not being edited" → the field shows the saved
  // value from the preview (a no-effect derived pattern that avoids the
  // react-hooks/set-state-in-effect rule this codebase enforces, and never
  // clobbers an in-progress edit when the preview reloads).
  const [extraTagsInput, setExtraTagsInput] = useState<string | null>(null);
  const [savingTags, setSavingTags] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [taxonomyLeaves, setTaxonomyLeaves] = useState<EtsyCategoryLeaf[] | null>(null);
  const [loadingTaxonomy, setLoadingTaxonomy] = useState(false);
  const [taxonomyLoadError, setTaxonomyLoadError] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);

  const showNotice = (text: string, ok = true) => {
    setNotice({ text, ok });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const loadPreview = useCallback(async (): Promise<{ ok: boolean; message?: string }> => {
    // No setState before the first await: called directly from the mount
    // effect below, and a synchronous setState there would trigger cascading
    // renders (react-hooks/set-state-in-effect) — matches the fetch-first
    // pattern used by AdminSettingsPanel.tsx elsewhere in this app. `loading`
    // only ever starts true (initial mount) and settles to false in `finally`;
    // later manual reloads (Refresh button, post-sync) update the data in
    // place without re-showing the full loading state. Returns a result
    // (rather than relying on state) so a caller like the Refresh Preview
    // button can show its own notice without racing React's state updates.
    try {
      const [previewRes, listingsRes] = await Promise.all([
        fetch('/api/admin/etsy/preview', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ productId }),
        }),
        fetch('/api/admin/etsy/listings'),
      ]);
      const previewData = await previewRes.json().catch(() => null);
      if (!previewRes.ok) throw new Error(previewData?.error || 'Could not load the Etsy preview.');
      const listingsData = await listingsRes.json().catch(() => null);
      setPreview(previewData as PreviewResponse);
      setListing((listingsData?.listings?.[productId] as EtsyListingSummary | undefined) ?? null);
      setLoadError(null);
      return { ok: true };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Could not load the Etsy preview.';
      setLoadError(message);
      return { ok: false, message };
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    const run = async () => { await loadPreview(); };
    void run();
  }, [loadPreview]);

  // Pencil edits on the product-backed rows — the same editors as the
  // "Review before submitting" window, saved to the product row, then the
  // preview re-runs (DECISIONS.md → "Review-window edits write to the product").
  const fieldEditor = useProductFieldEditor({
    marketplace: 'etsy',
    productId,
    fields: preview?.productFields ?? null,
    productType: preview?.productFields?.product_type ?? preview?.productType ?? null,
    disabled: syncing || busyAction !== null || pushingPrice || savingTags || savingCategory,
    onOpen: () => setCategoryPickerOpen(false),
    onSaved: async (patch, key) => {
      onProductEdited?.(productId, patch);
      const result = await loadPreview();
      showNotice(
        result.ok
          ? `${FIELD_LABEL[key]} saved · preview refreshed.`
          : `${FIELD_LABEL[key]} saved, but the preview did not refresh: ${result.message ?? 'try Refresh Preview.'}`,
        result.ok,
      );
    },
  });

  const handleRefreshClick = async () => {
    const result = await loadPreview();
    showNotice(result.ok ? 'Preview refreshed.' : (result.message ?? 'Could not refresh the preview.'), result.ok);
  };

  const runSyncLoop = async (mode: 'publish' | 'update') => {
    setSyncing(true);
    setProgress(null);
    let imageProgressTotal: number | null = null;
    // Stall detection: if the exact same progress comes back repeatedly,
    // stop instead of polling forever. Confirmed live 2026-07-08 (session
    // 9): a persistently-failing image caused 100+ identical polls against
    // the same batch, hammering Etsy's API, with the real failure reason
    // never shown (warnings were previously only surfaced once done became
    // true — fixed below too). sync.ts now has its own server-side circuit
    // breaker for the same scenario; this is a second, independent guard.
    let lastProgressSignature: string | null = null;
    let stallCount = 0;
    try {
      for (;;) {
        const res = await fetch('/api/admin/etsy/sync', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ productId, mode }),
        });
        const data = (await res.json().catch(() => null)) as SyncStepResult | null;
        if (!res.ok || !data) throw new Error('Sync request failed.');
        if (data.error) {
          showNotice(data.error.message, false);
          break;
        }
        if (!data.done) {
          let displayProgress = data.progress ?? null;
          if (displayProgress?.step === 'images' && displayProgress.total != null) {
            imageProgressTotal ??= displayProgress.total;
            displayProgress = cumulativeImageProgress(displayProgress, imageProgressTotal);
          }
          setProgress(displayProgress);
          if (data.warnings?.length) showNotice(data.warnings.join(' '), false);
          const signature = JSON.stringify(data.progress);
          if (signature === lastProgressSignature) {
            stallCount += 1;
            if (stallCount >= 5) {
              showNotice('Sync stalled — no progress after several attempts, stopping to avoid hammering Etsy. See the notice above for the actual failure reason, or try again.', false);
              break;
            }
          } else {
            stallCount = 0;
            lastProgressSignature = signature;
          }
          continue;
        }
        if (data.warnings?.length) showNotice(data.warnings.join(' '), true);
        else showNotice(`Synced — ${STATE_LABELS[data.syncState] ?? data.syncState}.`, true);
        break;
      }
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Sync failed.', false);
    } finally {
      setSyncing(false);
      setProgress(null);
      await loadPreview();
      onSynced?.(); // refresh the parent table's status chips
    }
  };

  const runAction = async (action: 'delist' | 'reactivate') => {
    setBusyAction(action);
    try {
      const res = await fetch('/api/admin/etsy/delist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId, action }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Action failed.');
      showNotice(action === 'delist' ? 'Deactivated on Etsy.' : 'Reactivated on Etsy.', true);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Action failed.', false);
    } finally {
      setBusyAction(null);
      await loadPreview();
      onSynced?.(); // refresh the parent table's status chips
    }
  };

  // Reconciles with the real Etsy listing — catches out-of-band changes our
  // DB can't learn about on its own: the owner deleting a draft on etsy.com
  // (resets to not-listed), or activating a draft there (flips our chip to
  // "Active on Etsy"). Read-only on Etsy's side (a GET), so it's safe to call
  // any time the listing is linked; loadPreview() below re-renders the chip.
  const checkStatus = async () => {
    setBusyAction('check-status');
    try {
      const res = await fetch('/api/admin/etsy/verify-listing', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not check Etsy status.');
      showNotice(data.message ?? 'Checked Etsy status.', true);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not check Etsy status.', false);
    } finally {
      setBusyAction(null);
      await loadPreview();
      onSynced?.(); // refresh the parent table's status chips
    }
  };

  // Lean price-only push for THIS listing (updateListingInventory only — no
  // images/properties). price-only completes in one server call (no polling),
  // so this is a plain one-shot. Only offered for already-listed products.
  const pushPriceOnly = async () => {
    setPushingPrice(true);
    try {
      const res = await fetch('/api/admin/etsy/sync', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId, mode: 'price-only' }),
      });
      const data = (await res.json().catch(() => null)) as SyncStepResult | null;
      if (!res.ok || !data) throw new Error('Price push failed.');
      if (data.error) showNotice(data.error.message, false);
      else showNotice('Price pushed to Etsy.', true);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Price push failed.', false);
    } finally {
      setPushingPrice(false);
      await loadPreview();
      onSynced?.(); // refresh the parent table's status chips
    }
  };

  // Save the owner's custom tags (comma-separated) → etsy_listings.extra_tags,
  // then reload the preview so payload.tags reflects the merged result. Resetting
  // the input to null lets the field fall back to the freshly-saved value.
  const saveTags = async () => {
    if (extraTagsInput === null) return;
    const tags = extraTagsInput.split(',').map((tag) => tag.trim()).filter(Boolean);
    setSavingTags(true);
    try {
      const res = await fetch('/api/admin/etsy/tags', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId, tags }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not save the tags.');
      showNotice('Additional tags saved.', true);
      setExtraTagsInput(null);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not save the tags.', false);
    } finally {
      setSavingTags(false);
      await loadPreview();
    }
  };

  const openCategoryPicker = async () => {
    fieldEditor.close();
    setCategoryPickerOpen(true);
    if (taxonomyLeaves || loadingTaxonomy) return;
    setLoadingTaxonomy(true);
    setTaxonomyLoadError(null);
    try {
      const res = await fetch('/api/admin/etsy/taxonomy');
      const data = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(data?.leaves)) throw new Error(data?.error || 'Could not load Etsy categories.');
      setTaxonomyLeaves(data.leaves as EtsyCategoryLeaf[]);
    } catch (err) {
      setTaxonomyLoadError(err instanceof Error ? err.message : 'Could not load Etsy categories.');
    } finally {
      setLoadingTaxonomy(false);
    }
  };

  const saveCategory = async (taxonomyId: number | null, taxonomyPath: string | null) => {
    setSavingCategory(true);
    try {
      const res = await fetch('/api/admin/etsy/category', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ productId, taxonomyId, taxonomyPath }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not save the category.');
      showNotice(taxonomyId ? 'Category saved.' : 'Reverted to the automatic category.', true);
      setCategoryPickerOpen(false);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Could not save the category.', false);
    } finally {
      setSavingCategory(false);
      await loadPreview();
    }
  };

  if (loading) return <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>Loading Etsy status…</p>;
  // Only the initial load (no preview yet) replaces the panel with a bare
  // error line; a later failed Refresh Preview click keeps the existing
  // panel/data on screen and reports the failure via the notice banner
  // instead (same as every other action button below).
  if (loadError && !preview) return <p className="text-xs" style={{ color: 'var(--color-error)' }}>{loadError}</p>;
  if (!preview) return null;

  const stateLabel = listing ? (STATE_LABELS[listing.sync_state] ?? listing.sync_state) : 'Not listed';
  const alreadyListed = Boolean(listing?.etsy_listing_id);
  // Which structured-property row to show in the dry-run. Mirrors sync.ts's
  // server-side LENGTH_BEARING_PRODUCT_TYPES (every pinned category except
  // Ring, which has no buyer-facing length concept — Ring size instead, an
  // unrelated enumerated property).
  const isLengthBearing = preview.productType != null && preview.productType !== 'Ring' && preview.productType !== 'Other';
  const isRing = preview.productType === 'Ring';
  const fields = preview.productFields ?? null;
  const actionsBusy = syncing || busyAction !== null || pushingPrice || savingTags || savingCategory || fieldEditor.saving;

  // Editable custom-tags field: show the in-progress edit if any, else the saved
  // value from the preview. "Dirty" gates the Save button.
  const savedExtraTags = (preview.extraTags ?? []).join(', ');
  const extraTagsValue = extraTagsInput ?? savedExtraTags;
  const extraTagsDirty = extraTagsInput !== null && extraTagsInput.trim() !== savedExtraTags.trim();

  // A product-backed value with its pencil; the cell spans both columns while
  // its editor is open so the inputs have room.
  const valueCell = (key: EditorKey, label: string, value: ReactNode, note?: string) => (
    <div className={fieldEditor.editorKey === key ? 'md:col-span-2' : undefined}>
      <span className="form-label">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <span>{value}</span>
        {fieldEditor.pencil(key, label)}
      </div>
      {note && <p className="text-[0.7rem] italic opacity-75">{note}</p>}
      {fieldEditor.inlineEditor(key)}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {notice && (
        <div
          className="px-3 py-2 text-xs font-medium"
          role="status"
          style={{
            background: notice.ok ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'color-mix(in srgb, var(--color-error) 10%, transparent)',
            border: `1px solid ${notice.ok ? 'color-mix(in srgb, var(--color-primary) 28%, transparent)' : 'color-mix(in srgb, var(--color-error) 28%, transparent)'}`,
            color: notice.ok ? 'var(--color-primary)' : 'var(--color-error)',
          }}
        >
          {notice.text}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span
          className="inline-flex text-[0.6rem] font-bold uppercase tracking-widest px-2 py-0.5"
          style={{
            background: listing?.sync_state === 'error' ? 'color-mix(in srgb, var(--color-error) 16%, transparent)' : 'color-mix(in srgb, var(--color-primary) 14%, transparent)',
            color: listing?.sync_state === 'error' ? 'var(--color-error)' : 'var(--color-primary)',
          }}
        >
          {stateLabel}
        </span>
        {listing?.etsy_listing_id && (
          <a
            href={listing.listing_state === 'active' ? ETSY_MANAGE_ACTIVE_URL : ETSY_MANAGE_DRAFT_URL}
            target="_blank"
            rel="noreferrer"
            className="text-xs underline"
            style={{ color: 'var(--color-primary)' }}
          >
            View on Etsy
          </a>
        )}
      </div>

      {listing?.last_error && <p className="text-xs" style={{ color: 'var(--color-error)' }}>{listing.last_error}</p>}

      <div>
        <p className="form-label mb-1">Pre-flight</p>
        <ul className="flex flex-col gap-1">
          {preview.preflight.map((check) => (
            <li
              key={check.check}
              className="text-xs flex items-start gap-2"
              style={{ color: !check.ok ? 'var(--color-error)' : check.message ? '#a9760a' : 'var(--color-on-surface-variant)' }}
            >
              <AppIcon name={!check.ok ? 'error' : check.message ? 'warning' : 'check_circle'}  style={{ fontSize: '14px', lineHeight: '1.4' }} aria-hidden="true" />
              <span>{check.message ?? check.check}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid md:grid-cols-2 gap-3 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
        <div>
          <span className="form-label">Title</span>
          <p>{preview.payload.title}</p>
        </div>
        <div>
          <span className="form-label">Price</span>
          <p>
            {preview.payload.priceLocked && preview.payload.price != null
              // A sold item: the recorded sale price, never marked up again (2026-12-09).
              ? `Sold${preview.payload.soldChannel ? ` on ${preview.payload.soldChannel === 'ebay' ? 'eBay' : 'Etsy'}` : ''} for $${preview.payload.price.toFixed(2)}${
                preview.payload.priceBeforeMarkup != null ? ` · site price $${preview.payload.priceBeforeMarkup.toFixed(2)}` : ''}`
              : `${preview.payload.price != null ? `$${preview.payload.price.toFixed(2)}` : '—'}${
                preview.payload.priceBeforeMarkup != null && preview.payload.price != null ? ` (site: $${preview.payload.priceBeforeMarkup.toFixed(2)})` : ''}`}
          </p>
        </div>
        {valueCell('quantity', 'Quantity', preview.payload.quantity)}
        <div>
          <span className="form-label">Tags</span>
          <p>{preview.payload.tags.join(', ') || '—'}</p>
        </div>
        {valueCell('metal', 'Materials', preview.payload.materials.join(', ') || '—', 'From metal and purity')}
        <div className="md:col-span-2">
          <span className="form-label">Additional tags</span>
          <p className="text-[0.7rem] mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>
            Comma-separated custom tags, merged into the auto-generated tags above (yours appear first). Etsy caps a listing at 13 tags total, so extras beyond that are dropped. Re-sync to push changes to an already-listed item.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={extraTagsValue}
              onChange={(event) => setExtraTagsInput(event.target.value)}
              placeholder="e.g. charm bracelet, gift for her"
              className="form-field flex-1"
              disabled={savingTags}
              aria-label="Additional Etsy tags"
            />
            <button
              type="button"
              onClick={() => void saveTags()}
              disabled={savingTags || !extraTagsDirty}
              className="gold-button text-xs disabled:opacity-50"
            >
              {savingTags ? 'Saving…' : 'Save tags'}
            </button>
          </div>
        </div>
        {valueCell(
          'item_year',
          'When made',
          `${preview.payload.whenMade}${preview.payload.whenMadeUsedFallback ? ' (fallback)' : ''}`,
          fields?.item_year ? `From the item year (${fields.item_year})` : 'No item year set — Etsy gets the vintage fallback',
        )}
        {isLengthBearing && valueCell(
          'length',
          'Length',
          preview.structuredProperties?.length
            ? <>{preview.structuredProperties.length} <span style={{ color: 'var(--color-on-surface-variant)' }}>· pushes on sync</span></>
            : 'No length set — nothing to push',
        )}
        {isRing && valueCell(
          'length',
          'Ring size',
          preview.structuredProperties?.ringSize
            ? <>{preview.structuredProperties.ringSize} (US/CA) <span style={{ color: 'var(--color-on-surface-variant)' }}>· pushes on sync</span></>
            : 'No size in the length field — nothing to push',
        )}
        <div className="md:col-span-2">
          <span className="form-label">Category</span>
          <div className="flex flex-wrap items-center gap-2">
            <span>{preview.payload.taxonomyPath ?? '—'}</span>
            {preview.payload.taxonomyIsOverride && (
              <span className="text-[0.65rem] font-bold uppercase tracking-wide" style={{ color: 'var(--color-primary)' }}>Manually selected</span>
            )}
            {preview.payload.taxonomyIsApproximate && (
              <span className="text-[0.65rem] font-bold uppercase tracking-wide" style={{ color: '#a9760a' }}>Closest match — review</span>
            )}
            {!categoryPickerOpen && (
              <PencilButton label="Change Etsy category" onClick={() => void openCategoryPicker()} disabled={actionsBusy} />
            )}
            {!categoryPickerOpen && preview.payload.taxonomyIsOverride && (
              <button type="button" onClick={() => void saveCategory(null, null)} disabled={actionsBusy} className="outline-button text-xs">
                {savingCategory ? 'Saving…' : 'Reset to automatic'}
              </button>
            )}
          </div>
          {categoryPickerOpen && loadingTaxonomy && (
            <p role="status" className="mt-2 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>Loading Etsy categories…</p>
          )}
          {categoryPickerOpen && taxonomyLoadError && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <p className="text-xs" role="alert" style={{ color: 'var(--color-error)' }}>{taxonomyLoadError}</p>
              <button type="button" onClick={() => setCategoryPickerOpen(false)} className="outline-button text-xs">Close</button>
            </div>
          )}
          {categoryPickerOpen && taxonomyLeaves && (
            <EtsyCategoryDropdown
              leaves={taxonomyLeaves}
              selectedPath={preview.payload.taxonomyPath ?? null}
              onSelect={(leaf) => void saveCategory(leaf.id, leaf.path)}
              onCancel={() => setCategoryPickerOpen(false)}
              disabled={savingCategory}
            />
          )}
        </div>
        <div>
          <span className="form-label">Photos</span>
          <p>{preview.payload.images.length}</p>
        </div>
      </div>

      {progress && (
        <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
          {progress.step === 'images' ? `Uploading image ${progress.uploaded ?? 0} of ${progress.total ?? '?'}…` : `Working on ${progress.step}…`}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void handleRefreshClick()} disabled={loading || syncing || fieldEditor.saving} className="outline-button text-sm">
          Refresh Preview
        </button>
        {alreadyListed && (
          <button type="button" onClick={() => void checkStatus()} disabled={busyAction !== null || syncing} className="outline-button text-sm">
            {busyAction === 'check-status' ? 'Checking…' : 'Check Etsy Status'}
          </button>
        )}
        {!alreadyListed ? (
          <button type="button" onClick={() => void runSyncLoop('publish')} disabled={!preview.eligible || syncing || fieldEditor.saving} className="gold-button text-sm disabled:opacity-50">
            {syncing ? 'Syncing…' : 'Sync to Etsy'}
          </button>
        ) : (
          <button type="button" onClick={() => void runSyncLoop('update')} disabled={syncing || fieldEditor.saving} className="gold-button text-sm">
            {syncing ? 'Syncing…' : 'Sync Updates'}
          </button>
        )}
        {alreadyListed && (
          <button
            type="button"
            onClick={() => void pushPriceOnly()}
            disabled={pushingPrice || syncing || busyAction !== null}
            className="outline-button text-sm"
            title="Push just the current price to Etsy (no photos or details)"
          >
            {pushingPrice ? 'Pushing price…' : 'Push price'}
          </button>
        )}
        {alreadyListed && listing?.sync_state !== 'delisted' && (
          <button type="button" onClick={() => void runAction('delist')} disabled={busyAction !== null} className="outline-button text-sm">
            {busyAction === 'delist' ? 'Deactivating…' : 'Deactivate on Etsy'}
          </button>
        )}
        {alreadyListed && listing?.sync_state === 'delisted' && (
          <button type="button" onClick={() => void runAction('reactivate')} disabled={busyAction !== null} className="outline-button text-sm">
            {busyAction === 'reactivate' ? 'Reactivating…' : 'Reactivate on Etsy'}
          </button>
        )}
      </div>
    </div>
  );
}
