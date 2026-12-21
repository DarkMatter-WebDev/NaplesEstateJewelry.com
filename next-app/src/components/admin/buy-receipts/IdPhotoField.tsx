'use client';

import { useRef, useState } from 'react';
import AdminModal from '@/components/admin/AdminModal';
import IdPhotoCapture from './IdPhotoCapture';
import { prepareIdPhoto } from './buy-receipt-client';

/**
 * The "Seller ID photo" strip under the seller fields. Screen only (`no-print`):
 * it is a control, not part of the receipt. "Use webcam" opens the capture
 * window; "Choose a photo" takes a picture file (a phone photo, a scan).
 *
 * It only hands the picture to its parent. Whether that means "hold it until
 * the receipt is saved" (new receipt) or "upload now" (saved receipt) is the
 * parent's business.
 *
 * "Fill form from ID" (owner, 2026-10-09) is the small box the New receipt
 * form adds through `autoFill`: ticked, the parent has the AI read the photo
 * and fill the seller boxes that are still empty. Without the prop (a saved
 * receipt's page) there is no box and nothing is ever sent.
 */
export default function IdPhotoField({
  previewUrl,
  busy = false,
  note,
  onPick,
  onRemove,
  autoFill,
  carried,
  words,
  viewOnly = false,
}: {
  /** What to show: an object URL for a photo not uploaded yet, or a signed link. */
  previewUrl: string | null;
  busy?: boolean;
  /** A line under the title, e.g. an upload error. */
  note?: { text: string; ok: boolean } | null;
  onPick: (photo: Blob) => void;
  onRemove: () => void;
  /** The "Fill form from ID" box, and whether a photo is being read right now. */
  autoFill?: { checked: boolean; onChange: (checked: boolean) => void; reading: boolean };
  /**
   * "Previous customer" (2026-12-12): the seller's last ID photo, from an earlier
   * receipt. `checked` ("Use this ID") = a copy goes with this receipt when it is
   * saved; the strip then shows that photo. Retake / Choose replace it with a new one.
   */
  carried?: { from: string; checked: boolean; onChange: (checked: boolean) => void };
  /** Other wording for another use of the strip — the pickup log (2026-11-21). Defaults: the buy receipt's. */
  words?: { name?: string; hint?: string; fill?: string };
  /**
   * A saved receipt opened from the Log (owner, 2026-12-20): the photo shows (tap to enlarge), with no
   * Retake / Choose / Remove — those come with Edit.
   */
  viewOnly?: boolean;
}) {
  const name = words?.name ?? 'Seller ID photo';
  const hint = words?.hint ?? "Kept with this receipt. Not printed on the seller's copy.";
  const fileRef = useRef<HTMLInputElement>(null);
  const [capturing, setCapturing] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const has = Boolean(previewUrl);
  const working = busy || preparing;
  const usingCarried = Boolean(carried?.checked) && has;

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPreparing(true);
    try {
      onPick(await prepareIdPhoto(file));
    } finally {
      setPreparing(false);
    }
  }

  const buttonClass = 'brs-strip-btn border bg-white px-3 py-1.5 text-xs font-semibold';
  const buttonStyle = { borderColor: '#d5c697', color: '#735c00' } as const;

  return (
    <div
      className="brs-strip no-print mt-3 flex flex-wrap items-center gap-3 px-3 py-2.5"
      style={usingCarried ? { border: '1px solid #d4af37', background: '#fffdf3' } : { border: '1px dashed #d5c697', background: '#fbf9f2' }}
    >
      {has ? (
        <button type="button" onClick={() => setViewing(true)} aria-label="View the ID photo" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl ?? ''} alt={name} style={{ width: 96, height: 60, objectFit: 'cover', border: '1px solid #d5c697' }} />
        </button>
      ) : (
        <div
          className="flex shrink-0 items-center justify-center text-[11px]"
          style={{ width: 96, height: 60, border: '1px solid #d5c697', background: '#ffffff', color: '#746b5b' }}
        >
          No photo
        </div>
      )}
      <div className="brs-strip-text min-w-[150px] flex-1">
        <div className="text-[13px]" style={{ color: '#1a1c1c' }}>
          {working
            ? 'Working on the photo…'
            : autoFill?.reading
              ? 'Reading the ID…'
              : usingCarried
                ? <>{name} · <strong>from {carried?.from}</strong></>
                : has ? `${name} attached` : `${name} (optional)`}
        </div>
        <div className="text-[11.5px]" style={{ color: note && !note.ok ? '#a32d2d' : '#746b5b' }}>
          {note?.text ?? (viewOnly && !has ? 'None on this receipt. Press Edit to add one.' : usingCarried ? 'A copy goes with this receipt when you save. Glance at it: if the license has been renewed, take a new one.' : hint)}
        </div>
      </div>
      {carried && (
        <label className="brs-strip-check flex shrink-0 cursor-pointer items-center gap-1.5 text-[11.5px]" style={{ color: '#1a1c1c' }} title={`The ID photo from ${carried.from}`}>
          <input
            type="checkbox"
            checked={carried.checked}
            disabled={working}
            onChange={(event) => carried.onChange(event.target.checked)}
            style={{ width: 14, height: 14, accentColor: '#735c00' }}
          />
          Use this ID
        </label>
      )}
      {autoFill && (
        <label className="brs-strip-check flex shrink-0 cursor-pointer items-center gap-1.5 text-[11.5px]" style={{ color: '#1a1c1c' }}>
          <input
            type="checkbox"
            checked={autoFill.checked}
            onChange={(event) => autoFill.onChange(event.target.checked)}
            style={{ width: 14, height: 14, accentColor: '#735c00' }}
          />
          {words?.fill ?? 'Fill form from ID'}
        </label>
      )}
      {!viewOnly && (
        <>
          <button type="button" className={buttonClass} style={buttonStyle} disabled={working} onClick={() => setCapturing(true)}>
            {has ? 'Retake' : 'Use webcam'}
          </button>
          <button type="button" className={buttonClass} style={buttonStyle} disabled={working} onClick={() => fileRef.current?.click()}>
            Choose a photo
          </button>
          {has && (
            <button type="button" className="brs-strip-remove text-xs underline" style={{ color: '#746b5b' }} disabled={working} onClick={onRemove}>
              Remove
            </button>
          )}
        </>
      )}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      {capturing && <IdPhotoCapture title={name} onCapture={onPick} onClose={() => setCapturing(false)} />}
      {viewing && previewUrl && (
        <AdminModal title={name} onClose={() => setViewing(false)} maxWidth="max-w-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt={name} className="mx-auto max-h-[75vh] w-auto max-w-full" />
        </AdminModal>
      )}
    </div>
  );
}
