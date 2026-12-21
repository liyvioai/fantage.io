export type LeadInputs = { leads: number; percent: number; value: number };

/** 1 in 5 recovered leads becomes a customer. */
const LEADS_PER_CUSTOMER = 5;

export function estimate({ leads, percent, value }: LeadInputs) {
  const lost = Math.round((leads * percent) / 100);
  const won = Math.round(lost / LEADS_PER_CUSTOMER);
  const perMonth = (lost / LEADS_PER_CUSTOMER) * value;
  return { lost, won, perMonth, perYear: perMonth * 12 };
}
