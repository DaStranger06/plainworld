// The invented tax system from the guide "How taxes work". One note is 1,000 of income.
export const BANDS = [{ from: 0, to: 10, rate: 0 }, { from: 10, to: 40, rate: 0.2 }, { from: 40, to: 80, rate: 0.4 }];
export const NOTES = 80;
/** The rate on one note, counted from 0. */
export const rateOf = (note: number) => BANDS.find((b) => note < b.to)!.rate;
export const tax = (notes: number) => BANDS.reduce((t, b) => t + Math.max(0, Math.min(notes, b.to) - b.from) * 1000 * b.rate, 0);
/** The common mistake: the top band's rate charged on every note. */
export const mythTax = (notes: number) => (notes ? notes * 1000 * rateOf(notes - 1) : 0);
export const overall = (notes: number) => (notes ? tax(notes) / (notes * 1000) : 0);
