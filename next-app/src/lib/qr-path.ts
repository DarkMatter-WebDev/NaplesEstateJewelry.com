import QRCode from 'qrcode';

const QUIET_ZONE = 2;

/** A QR code as one SVG path, white border included: draw it in a `0 0 box box` viewBox on white. */
export function qrPath(text: string): { d: string; box: number } {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let d = '';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (modules.get(row, col)) d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
    }
  }
  return { d, box: size + QUIET_ZONE * 2 };
}
