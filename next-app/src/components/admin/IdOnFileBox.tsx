'use client';

import { useState } from 'react';
import AdminModal from '@/components/admin/AdminModal';
import { useIdPhotoUrl } from '@/components/admin/buy-receipts/buy-receipt-client';
import { hasIdFile, idPictureLabel, type IdFile, type IdPicture } from '@/lib/customer-id-file';

/**
 * "ID on file" (owner, mockups 1 + 2, approved 2026-12-25): the person's newest
 * ID photo and newest fingerprint, small, with "View larger". Shared by the
 * In-store and Remote sale forms (after a "Previous customer" pick) and the
 * order page's Customer block. Nothing on file = no box.
 *
 * "Erase this photo" (mockup 3, 2026-12-25) is inside View larger, asks first,
 * and exists ONLY for a picture kept from a deleted receipt.
 *
 * ⛔ View only, admin only: nothing here is saved on the order, and it must
 * never be put on a receipt, invoice, gift slip, print page or email.
 */
export default function IdOnFileBox({
  file: given,
  name,
  contact,
  className = '',
}: {
  file: IdFile | null | undefined;
  name: string;
  /** Whose box this is, to look up what is left after an erase. */
  contact: { phone: string | null; email: string | null };
  className?: string;
}) {
  const [open, setOpen] = useState<'idPhoto' | 'thumbprint' | null>(null);
  const [asking, setAsking] = useState(false);
  const [erasing, setErasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** After an erase: what is left, for as long as the screen shows the same `given`. */
  const [after, setAfter] = useState<{ given: IdFile; file: IdFile; note: string } | null>(null);
  const erased = after && after.given === given ? after : null;
  const file = erased ? erased.file : given;
  const photoUrl = useIdPhotoUrl(file?.idPhoto?.path);
  const printUrl = useIdPhotoUrl(file?.thumbprint?.path);
  const note = erased && <p role="status" className="id-file-done">{erased.note}</p>;
  if (!hasIdFile(file)) return note ? <div className={`print:hidden ${className}`}>{note}<style>{ID_FILE_CSS}</style></div> : null;

  const shown = open ? file[open] : null;
  const shownUrl = open === 'idPhoto' ? photoUrl : printUrl;
  const shownLabel = open === 'idPhoto' ? 'ID photo' : 'Fingerprint';
  const word = open === 'idPhoto' ? 'photo' : 'fingerprint';

  function show(which: 'idPhoto' | 'thumbprint' | null) {
    if (erasing) return;
    setOpen(which);
    setAsking(false);
    setError(null);
  }

  async function erase() {
    if (!given || !file || !open || !shown || erasing) return;
    setErasing(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/customer-id-files/${shown.id}`, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ picture: open, ...contact }),
      });
      const data = (await res.json().catch(() => ({}))) as { erased?: boolean; idFile?: IdFile; error?: string };
      if (!res.ok || data.erased !== true) {
        setError(data.error ?? 'It could not be erased. Try again.');
      } else {
        // Only the erased kind changes: an older one takes its place, if there is one.
        setAfter({ given, file: { ...file, [open]: data.idFile?.[open] ?? null }, note: `The ${open === 'idPhoto' ? 'ID photo' : 'fingerprint'} was erased.` });
        setOpen(null);
        setAsking(false);
      }
    } catch {
      setError('Could not reach the server. Check the connection and try again.');
    }
    setErasing(false);
  }

  return (
    <div className={`print:hidden ${className}`}>
      {note}
      <div className="id-file">
      <div className="id-file-head">
        <strong>ID on file</strong>
        <span className="id-file-tag">Admin only · never printed</span>
      </div>
      <div className="id-file-pics">
        {file.idPhoto && <Picture label="ID photo" picture={file.idPhoto} url={photoUrl} onOpen={() => show('idPhoto')} />}
        {file.thumbprint && <Picture label="Fingerprint" picture={file.thumbprint} url={printUrl} onOpen={() => show('thumbprint')} narrow />}
      </div>
      </div>
      {shown && (
        <AdminModal title={`${name.trim() || shown.name} · ${shownLabel}`} onClose={() => show(null)}>
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>From {idPictureLabel(shown)}{shown.kind === 'kept' ? ' (deleted receipt)' : ''}</span>
              <span className="id-file-tag">Admin only</span>
            </div>
            {shownUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- a short-lived signed link to a private picture; next/image would cache a copy
              <img src={shownUrl} alt={`${shownLabel} on file`} className={`id-file-big${open === 'thumbprint' ? ' is-print' : ''}`} />
            ) : (
              <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>The picture did not load. Refresh the page and try again.</p>
            )}
            {shown.kind === 'receipt' ? (
              <p className="id-file-foot">
                This {word} belongs to receipt {shown.receiptNumber}. {shown.onVoid ? 'That receipt is void: deleting it is the only way to remove the picture.' : 'To remove it, open that receipt.'}
              </p>
            ) : asking ? (
              <div className="id-file-ask">
                <strong>Erase this {open === 'idPhoto' ? 'ID photo' : 'fingerprint'} for good?</strong>
                <p>
                  It comes off the sale forms, the buy form and the order page. This cannot be undone.
                  {open === 'idPhoto' && file.thumbprint ? ' The fingerprint stays.' : open === 'thumbprint' && file.idPhoto ? ' The ID photo stays.' : ''}
                </p>
                {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button type="button" className="outline-button text-xs" disabled={erasing} onClick={() => { setAsking(false); setError(null); }}>Keep it</button>
                  <button type="button" className="gold-button text-xs" style={{ background: 'var(--color-error)', boxShadow: 'none' }} disabled={erasing} onClick={() => void erase()}>
                    {erasing ? 'Erasing…' : `Erase ${word}`}
                  </button>
                </div>
              </div>
            ) : (
              <div className="id-file-foot">
                <span>Kept when the receipt was deleted.</span>
                <button type="button" className="id-file-erase" onClick={() => setAsking(true)}>Erase this {word}</button>
              </div>
            )}
          </div>
        </AdminModal>
      )}
      <style>{ID_FILE_CSS}</style>
    </div>
  );
}

function Picture({ label, picture, url, onOpen, narrow = false }: { label: string; picture: IdPicture; url: string | null; onOpen: () => void; narrow?: boolean }) {
  return (
    <button type="button" className="id-file-pic" onClick={onOpen} aria-label={`${label}, ${idPictureLabel(picture)}. View larger`}>
      <span className={`id-file-thumb${narrow ? ' is-print' : ''}`}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element -- a short-lived signed link to a private picture; next/image would cache a copy
          <img src={url} alt="" />
        )}
      </span>
      <span className="id-file-text">
        <strong>{label}</strong>
        <span className="id-file-from">{idPictureLabel(picture)}</span>
        <span className="id-file-more">View larger</span>
      </span>
    </button>
  );
}

const ID_FILE_CSS = `
.id-file{container-type:inline-size;border:1px dashed #cbb980;border-radius:14px;background:#fbf9f2;padding:11px 13px;color:#1a1c1c}
.id-file-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 10px;margin-bottom:9px;font-size:14px}
.id-file-tag{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;background:#f3e6d8;color:#7a4a1c;border-radius:99px;padding:3px 9px;white-space:nowrap}
.id-file-pics{display:grid;gap:8px 12px}
@container (min-width: 440px){.id-file-pics{grid-template-columns:1.25fr 1fr}}
.id-file-pic{display:flex;gap:10px;align-items:center;min-width:0;padding:4px;border:0;border-radius:10px;background:none;text-align:left;cursor:pointer;transition:background .18s,transform .12s}
.id-file-pic:hover{background:#f3ecd6}
.id-file-pic:active{transform:scale(.98)}
.id-file-pic:focus-visible{outline:2px solid #735c00;outline-offset:1px}
.id-file-thumb{flex:none;display:block;width:112px;height:70px;border:1px solid #d0c5af;border-radius:6px;background:#fff;overflow:hidden}
.id-file-thumb.is-print{width:54px;height:70px}
.id-file-thumb img{display:block;width:100%;height:100%;object-fit:contain}
.id-file-text{display:grid;min-width:0;font-size:12px;line-height:1.45}
.id-file-from{color:#746b5b;font-size:11.5px}
.id-file-more{color:#735c00;font-weight:600;text-decoration:underline}
.id-file-big{display:block;width:100%;max-height:70vh;object-fit:contain;border-radius:9px;border:1px solid #d0c5af;background:#fff}
.id-file-done{margin:0 0 10px;border:1px solid #b7dcc4;background:#f1f8f3;color:#16653c;border-radius:10px;padding:9px 13px;font-size:13px}
.id-file-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 14px;margin:0;font-size:12.5px;color:#4d4635}
.id-file-erase{border:0;border-radius:6px;background:none;padding:4px 6px;margin-right:-6px;color:#ba1a1a;font-size:13px;font-weight:600;text-decoration:underline;cursor:pointer;transition:background .18s,transform .12s}
.id-file-erase:hover{background:#fdeceb}
.id-file-erase:active{transform:scale(.97)}
.id-file-erase:focus-visible{outline:2px solid #ba1a1a;outline-offset:1px}
.id-file-ask{border:1px solid #e2a9a5;background:#fdf3f2;border-radius:12px;padding:13px 15px;font-size:14px}
.id-file-ask p{margin:3px 0 12px;font-size:12.5px;color:#4d4635;text-wrap:pretty}
.id-file-big.is-print{max-width:320px;margin:0 auto}
`;
