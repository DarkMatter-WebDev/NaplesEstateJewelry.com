/**
 * PayPal disputes (owner, 2026-12-27, dispute mockup 1). Pure rules, no I/O:
 * what a case means, what the order page says and when refunds are locked.
 * How it works: project-docs/features/paypal-disputes.md.
 *
 * ⛔ A closing code we do not know keeps refunds locked. RESOLVED_WITH_PAYOUT
 * is one of those: PayPal's wording is "provided the merchant OR customer with
 * protection", so the customer may already have the money.
 *
 * PayPal can decide, and take the money, while `status` still says
 * UNDER_REVIEW (seen 2026-12-28). The decision is only in `adjudications` and
 * `fund_movements`; DECIDED_FOR_CUSTOMER is our own outcome code for it.
 */

export const DECIDED_FOR_CUSTOMER = 'DECIDED_FOR_CUSTOMER';

export type DisputeHistoryEntry = { event: string; at: string; status: string; outcome: string | null };

/** One row of `paypal_disputes`. */
export type PayPalDispute = {
  dispute_id: string;
  order_id: string | null;
  status: string;
  stage: string | null;
  channel: string | null;
  reason: string | null;
  outcome: string | null;
  amount: number | string | null;
  money_held: boolean;
  respond_by: string | null;
  opened_at: string | null;
  paypal_at: string;
  history: DisputeHistoryEntry[];
  alerts: Record<string, string>;
};

export const DISPUTE_COLUMNS = 'dispute_id, order_id, status, stage, channel, reason, outcome, amount, money_held, respond_by, opened_at, paypal_at, history, alerts';

function obj(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}
function str(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** The shop's side of one kind of money movement: taken minus given back, and whether any was given back. */
function sellerNet(moves: Record<string, unknown>[], reasons: string[]): { net: number; credited: boolean } {
  let net = 0;
  let credited = false;
  for (const move of moves) {
    if (move.party !== 'SELLER' || !reasons.includes(String(move.reason))) continue;
    const value = Number(obj(move.amount).value) || 0;
    if (move.type === 'CREDIT') { net -= value; credited = true; } else net += value;
  }
  return { net: Math.round(net * 100) / 100, credited };
}

/** What PayPal took for the customer, or null. Needs both: its newest decision is against the shop, and the money moved. */
function takenForCustomer(adjudications: unknown, moves: Record<string, unknown>[]): number | null {
  const newest = (Array.isArray(adjudications) ? adjudications.map(obj) : [])
    .sort((a, b) => Date.parse(str(a.adjudication_time) ?? '') - Date.parse(str(b.adjudication_time) ?? ''))
    .at(-1);
  const { net } = sellerNet(moves, ['DISPUTE_SETTLEMENT']);
  return newest?.type === 'RECOVER_FROM_SELLER' && net > 0 ? net : null;
}

/** PayPal's dispute object (webhook `resource` or the Disputes API) as `record_paypal_dispute` takes it. Null = not a dispute. */
export function normalizePayPalDispute(raw: unknown): (Omit<PayPalDispute, 'order_id' | 'history' | 'alerts'> & { capture_id: string | null; currency: string | null }) | null {
  const d = obj(raw);
  const id = str(d.dispute_id);
  const at = str(d.update_time) ?? str(d.create_time);
  if (!id || !at) return null;
  const money = obj(d.dispute_amount);
  const amount = Number(money.value);
  const transactions = Array.isArray(d.disputed_transactions) ? d.disputed_transactions : [];
  const moves = Array.isArray(d.fund_movements) ? d.fund_movements.map(obj) : [];
  const hold = sellerNet(moves, ['HOLD_PLACED', 'HOLD_RELEASED']);
  const placed = moves.some((move) => move.reason === 'HOLD_PLACED' && move.party === 'SELLER');
  const taken = d.status === 'RESOLVED' ? null : takenForCustomer(d.adjudications, moves);
  return {
    dispute_id: id,
    status: str(d.status) ?? 'OTHER',
    stage: str(d.dispute_life_cycle_stage),
    channel: str(d.dispute_channel),
    reason: str(d.reason),
    outcome: str(obj(d.dispute_outcome).outcome_code) ?? (taken === null ? null : DECIDED_FOR_CUSTOMER),
    amount: taken !== null ? taken : str(money.value) && Number.isFinite(amount) ? amount : null,
    currency: str(money.currency_code),
    money_held: placed && (hold.net > 0 || !hold.credited),
    respond_by: str(d.seller_response_due_date),
    opened_at: str(d.create_time),
    paypal_at: at,
    capture_id: str(obj(transactions[0]).seller_transaction_id),
  };
}

export type DisputePhase = 'answer' | 'customer' | 'review' | 'check' | 'decided' | 'won' | 'lost' | 'closed';

export function disputePhase(dispute: { status: string; outcome: string | null }): DisputePhase {
  switch (dispute.status) {
    case 'RESOLVED':
      if (['RESOLVED_SELLER_FAVOUR', 'CANCELED_BY_BUYER', 'DENIED'].includes(dispute.outcome ?? '')) return 'won';
      if (['RESOLVED_BUYER_FAVOUR', 'ACCEPTED'].includes(dispute.outcome ?? '')) return 'lost';
      return 'closed';
    case 'OPEN':
    case 'WAITING_FOR_SELLER_RESPONSE': return 'answer';
  }
  // Still open at PayPal, but the money is gone. A question for the shop, above, comes first.
  if (dispute.outcome === DECIDED_FOR_CUSTOMER) return 'decided';
  switch (dispute.status) {
    case 'WAITING_FOR_BUYER_RESPONSE': return 'customer';
    case 'UNDER_REVIEW': return 'review';
    default: return 'check';
  }
}

export const isDisputeOpen = (dispute: { status: string }) => dispute.status !== 'RESOLVED';

/** What PayPal gave back to the customer over these cases, decided or closed; Infinity when it named no amount. */
export function returnedByDisputes(disputes: readonly Pick<PayPalDispute, 'status' | 'outcome' | 'amount'>[]): number {
  return disputes
    .filter((dispute) => (isDisputeOpen(dispute) ? dispute.outcome === DECIDED_FOR_CUSTOMER : disputePhase(dispute) === 'lost'))
    .reduce((sum, { amount }) => sum + (amount == null ? Infinity : Number(amount) || 0), 0);
}

/** Why refunds are locked, or null. Every case but one the shop won locks them. */
export function refundLock(disputes: readonly { status: string; outcome: string | null }[]): { title: string; detail: string } | null {
  const phases = disputes.map(disputePhase);
  if (phases.includes('decided')) return { title: 'Refunds are locked.', detail: 'PayPal already took the money back for the customer.' };
  if (disputes.some(isDisputeOpen)) {
    return { title: 'Refunds are locked while the dispute is open.', detail: 'A refund now could pay the customer twice. To give the money back, accept the claim in PayPal.' };
  }
  if (phases.includes('lost')) return { title: 'Refunds are locked.', detail: 'PayPal already gave the customer the money back.' };
  if (phases.includes('closed')) return { title: 'Refunds are locked.', detail: 'The customer may already have the money. Check the closed dispute in PayPal.' };
  return null;
}

const REASONS: Record<string, string> = {
  UNAUTHORISED: 'Customer says they didn’t make this payment',
  MERCHANDISE_OR_SERVICE_NOT_RECEIVED: 'Customer says it didn’t arrive',
  MERCHANDISE_OR_SERVICE_NOT_AS_DESCRIBED: 'Customer says it isn’t as described',
  CREDIT_NOT_PROCESSED: 'Customer says a refund is missing',
  DUPLICATE_TRANSACTION: 'Customer says they were charged twice',
  INCORRECT_AMOUNT: 'Customer says the amount is wrong',
  PAYMENT_BY_OTHER_MEANS: 'Customer says they paid another way',
};
export function disputeReason(reason: string | null): string {
  return REASONS[reason ?? ''] ?? 'See the case in PayPal';
}

export const isChargeback = (dispute: Pick<PayPalDispute, 'stage' | 'channel'>) => dispute.channel === 'EXTERNAL' || dispute.stage === 'CHARGEBACK';

export function disputeDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' });
}
export function disputeTime(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
}
export function disputeMoney(amount: number | string | null): string | null {
  const value = Number(amount);
  return amount == null || !Number.isFinite(value) ? null : `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type HandedOver = { fulfillment_status: string | null; shipping_method: string | null } | null;

export type DisputeView = { tone: 'red' | 'amber' | 'green' | 'grey'; heading: string; lead: string };

/** The dispute box's colour and words. */
export function disputeView(dispute: PayPalDispute, order: HandedOver): DisputeView {
  const phase = disputePhase(dispute);
  const amount = disputeMoney(dispute.amount) ?? 'The money';
  if (phase === 'won') return { tone: 'green', heading: 'Dispute closed: you won', lead: `You keep ${disputeMoney(dispute.amount) ? `the ${amount}` : 'the money'}.` };
  if (phase === 'lost') return { tone: 'grey', heading: 'Dispute closed: the customer got the money', lead: `PayPal returned ${disputeMoney(dispute.amount) ?? 'the money'} to the customer. Don’t refund it again.` };
  if (phase === 'closed') return { tone: 'grey', heading: 'Dispute closed: check the result in PayPal', lead: 'The customer may already have the money. Don’t refund it here.' };

  const by = dispute.respond_by ? ` by ${disputeDay(dispute.respond_by)}` : '';
  const next = {
    answer: `Answer in PayPal${by}.`,
    customer: 'PayPal is waiting for the customer.',
    review: 'PayPal is reviewing. Nothing else needed from you right now.',
    check: 'See the case in PayPal.',
    decided: `PayPal decided for the customer and took back ${disputeMoney(dispute.amount) ?? 'the money'}. Don’t refund it again.`,
  }[phase];
  if (order && (order.fulfillment_status === 'pending' || order.fulfillment_status === 'packed')) {
    const pickup = order.shipping_method === 'pickup';
    return { tone: 'red', heading: `Dispute open: don’t ${pickup ? 'hand over' : 'ship'} this order`, lead: `It hasn’t ${pickup ? 'been picked up' : 'shipped'}. ${next}` };
  }
  if (phase === 'decided') return { tone: 'red', heading: 'PayPal decided for the customer', lead: `PayPal took back ${disputeMoney(dispute.amount) ?? 'the money'}. Don’t refund it again.` };
  const held = dispute.money_held;
  if (phase === 'answer') return { tone: 'red', heading: `Dispute open: answer in PayPal${by}`, lead: `${held ? 'PayPal is holding the money. ' : ''}Send your proof, such as tracking and the receipt.` };
  if (phase === 'review') return { tone: 'amber', heading: 'Dispute open: PayPal is reviewing', lead: `Nothing needed from you right now.${held ? ' The money is still on hold.' : ''}` };
  if (phase === 'customer') return { tone: 'amber', heading: 'Dispute open: waiting for the customer', lead: `Nothing needed from you right now.${held ? ' The money is still on hold.' : ''}` };
  return { tone: 'red', heading: 'Dispute open: check it in PayPal', lead: held ? 'PayPal is holding the money.' : 'PayPal has the details.' };
}

/** The box's history: when it opened, then each change, repeats left out. */
export function disputeHistory(dispute: PayPalDispute): { at: string; text: string }[] {
  const told = dispute.alerts.opened && dispute.alerts.opened !== 'not sent' ? ' Alert sent to you.' : '';
  const lines = [{ at: dispute.opened_at ?? dispute.history[0]?.at ?? dispute.paypal_at, text: `Dispute opened.${told}` }];
  const words: Record<DisputePhase, string> = {
    answer: 'PayPal needs your answer',
    customer: 'Waiting for the customer',
    review: 'PayPal is reviewing',
    check: 'Updated by PayPal',
    decided: 'PayPal decided for the customer',
    won: 'Closed, you won',
    lost: 'Closed, customer refunded',
    closed: 'Closed, see the result in PayPal',
  };
  let last = '';
  dispute.history.forEach((entry, i) => {
    const text = words[disputePhase(entry)];
    // The first update is the opening itself, unless it already asks for an answer.
    if (text !== last && (i > 0 || disputePhase(entry) === 'answer')) lines.push({ at: entry.at, text });
    last = text;
  });
  return lines;
}

export type DisputeAlertKind = 'opened' | 'answer' | 'decided' | 'closed';

/**
 * Which alert this update deserves: opened, needs an answer, decided, closed; the rest
 * stay quiet. `keys` are marked as sent together, so a case that opens already
 * asking for an answer sends one alert, not two.
 */
export function disputeAlertKeys(dispute: PayPalDispute): { kind: DisputeAlertKind; keys: string[] } | null {
  const phase = disputePhase(dispute);
  const sent = (key: string) => key in dispute.alerts;
  const answer = `answer:${dispute.stage ?? ''}:${dispute.respond_by ?? ''}`;
  if (!isDisputeOpen(dispute)) return sent('closed') ? null : { kind: 'closed', keys: ['closed', ...(sent('opened') ? [] : ['opened'])] };
  if (phase === 'decided') return sent('decided') ? null : { kind: 'decided', keys: ['decided', ...(sent('opened') ? [] : ['opened'])] };
  if (!sent('opened')) return { kind: 'opened', keys: phase === 'answer' ? ['opened', answer] : ['opened'] };
  if (phase === 'answer' && !sent(answer)) return { kind: 'answer', keys: [answer] };
  return null;
}

export type DisputeAlertOrder = { order_number: string; customer_name: string | null; fulfillment_status: string | null; shipping_method: string | null } | null;

/** The words of an alert: the text message (plain letters only) and the email's parts. */
export function disputeAlert(kind: DisputeAlertKind, dispute: PayPalDispute, order: DisputeAlertOrder, url: string) {
  const name = order?.order_number ?? `PayPal case ${dispute.dispute_id}`;
  const amount = disputeMoney(dispute.amount);
  const what = amount ? `${name}, ${amount}` : name;
  const view = disputeView(dispute, order);
  const phase = disputePhase(dispute);
  const by = dispute.respond_by ? ` by ${disputeDay(dispute.respond_by)}` : '';
  const unshipped = order && (order.fulfillment_status === 'pending' || order.fulfillment_status === 'packed');
  const hold = unshipped ? (order.shipping_method === 'pickup' ? "Don't hand it over. " : "Don't ship it. ") : '';
  const result = phase === 'won' ? 'You won, you keep the money.' : phase === 'lost' ? "The customer got the money. Don't refund it again." : "Check the result in PayPal. Don't refund it here.";
  const text = kind === 'closed'
    ? `NEJ: dispute CLOSED on ${what}. ${result} ${url}`
    : kind === 'decided'
      ? `NEJ: PayPal DECIDED FOR THE CUSTOMER on ${name}${amount ? ` and took back ${amount}` : ''}. ${hold}Don't refund it again. ${url}`
    : kind === 'answer'
      ? `NEJ: PayPal NEEDS YOUR ANSWER on the dispute for ${what}. ${hold}Answer in PayPal${by}. ${url}`
      : `NEJ: DISPUTE opened on ${what}. ${hold}Don't refund it on the site.${phase === 'answer' ? ` Answer in PayPal${by}.` : ''} ${url}`;
  const title = kind === 'closed' ? 'PayPal dispute closed' : kind === 'decided' ? 'PayPal decided for the customer' : kind === 'answer' ? 'PayPal dispute needs your answer' : 'PayPal dispute opened';
  const lead = kind === 'closed' || kind === 'decided'
    ? view.lead
    : `${order?.customer_name || 'The customer'}${isChargeback(dispute) ? '’s bank asked for the money back.' : ' opened a dispute.'}${dispute.money_held ? ' PayPal is holding it while the case is open.' : ''}`;
  return {
    text,
    subject: `${title}: ${name}${amount ? ` · ${amount}` : ''}`,
    heading: kind === 'closed' || kind === 'decided' ? view.heading : hold ? view.heading : phase === 'answer' ? `Answer in PayPal${by}` : 'PayPal is reviewing it',
    lead,
    rows: [
      ['Order', name],
      ...(amount ? [['Amount', amount]] : []),
      ['Reason', disputeReason(dispute.reason)],
      ['Type', isChargeback(dispute) ? 'Chargeback, through the bank' : 'Opened in PayPal'],
    ] as [string, string][],
    warning: kind === 'closed' || kind === 'decided' ? null : 'Don’t refund it on the site: that could pay the customer twice.',
  };
}
