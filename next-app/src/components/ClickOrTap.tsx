/** "Click" on a computer, "Tap" on a phone or tablet. CSS picks (`.on-mouse` / `.on-touch`), so saved pages stay saved. */
export default function ClickOrTap({ click, tap }: { click: string; tap: string }) {
  return <><span className="on-mouse">{click}</span><span className="on-touch">{tap}</span></>;
}
