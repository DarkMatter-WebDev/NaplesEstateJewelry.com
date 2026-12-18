import { AppIcon } from '@/components/AppIcon';
import { formatCheckoutCurrency } from '@/lib/checkout-pricing';

const GOLD = '#735c00';

/**
 * The buyer's screen after paying while the payment is HELD for review
 * (owner, 2026-12-17, mockup 1 tab 3). Shared by the web checkout, the Buy
 * links (counter / availability) and the invoice pay page.
 *
 * ⛔ Never "paid" or "charged" here: the money is only authorized. Never a
 * reason or a fraud check either.
 */
export default function PendingReviewNotice({
  isEs,
  orderNumber,
  email,
  amount,
}: {
  isEs: boolean;
  orderNumber: string;
  email?: string | null;
  amount?: number | null;
}) {
  const held = typeof amount === 'number' && amount > 0 ? formatCheckoutCurrency(amount) : null;
  const rows: Array<[string, string]> = [
    [isEs ? 'Pago' : 'Payment', isEs ? 'Autorizado — aún no cobrado' : 'Authorized — not charged yet'],
    ...(held ? [[isEs ? 'Monto retenido' : 'Amount held', held] as [string, string]] : []),
    [isEs ? 'Su pieza' : 'Your piece', isEs ? 'Reservada para usted' : 'Reserved for you'],
  ];
  const steps = isEs
    ? [
        <>Pago autorizado. Su banco puede mostrar {held ?? 'el monto'} como un cargo <b>pendiente o retención temporal</b>.</>,
        <>Revisamos su pedido <b>personalmente</b>, normalmente en un día hábil.</>,
        <>Si lo aprobamos, se completa el pago y le enviamos su confirmación y luego su número de seguimiento. Si no podemos aprobarlo, la retención se libera y <b>no se le cobra</b>.</>,
      ]
    : [
        <>Payment authorized. Your bank may show {held ?? 'the amount'} as a <b>pending or temporary hold</b>.</>,
        <>We review your order <b>personally</b>, usually within one business day.</>,
        <>Approved: the payment is completed and we email your confirmation, then your tracking number. If we cannot approve it, the hold is released and <b>you are not charged</b>.</>,
      ];

  return (
    <div className="text-center">
      <AppIcon name="check_circle" style={{ fontSize: '44px', color: GOLD }} />
      <p className="mt-3 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD, fontFamily: 'var(--font-label)' }}>
        {isEs ? 'Gracias' : 'Thank you'}
      </p>
      <h1
        className="mx-auto mt-2 mb-3 max-w-xl text-3xl md:text-4xl font-bold text-balance"
        style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
      >
        {isEs ? 'Recibimos su pedido y está pendiente de nuestra revisión' : 'Your order is received and waiting for our review'}
      </h1>
      <p className="mb-5 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
        {isEs ? 'Pedido' : 'Order'} <span className="font-bold" style={{ color: GOLD }}>{orderNumber}</span>
        {email ? <> · {isEs ? 'confirmación enviada a' : 'confirmation sent to'} {email}</> : null}
      </p>
      <div
        className="mx-auto mb-5 max-w-md rounded-[10px] px-4 py-3 text-left"
        style={{ border: '1px solid rgba(115, 92, 0, 0.24)', background: '#fbf5e7' }}
      >
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-1 text-sm">
            <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
            <span className="text-right font-semibold" style={{ color: 'var(--color-on-surface)' }}>{value}</span>
          </div>
        ))}
      </div>
      <ol className="mx-auto mb-5 max-w-md list-none p-0 text-left text-sm leading-relaxed" style={{ color: 'var(--color-on-surface)' }}>
        {steps.map((step, index) => (
          <li key={index} className="relative py-2 pl-9">
            <span
              className="absolute left-0 top-2 grid h-6 w-6 place-items-center rounded-full text-xs font-bold"
              style={{ background: index === 0 ? GOLD : 'var(--color-surface-container)', color: index === 0 ? '#fff' : 'var(--color-on-surface-variant)' }}
            >
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mb-6 text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
        {isEs ? '¿Preguntas? Llame o envíe un mensaje de texto al' : 'Questions? Call or text'}{' '}
        <a href="tel:+12394048505" className="whitespace-nowrap font-semibold" style={{ color: 'var(--color-on-surface)' }}>(239) 404-8505</a>
      </p>
    </div>
  );
}
