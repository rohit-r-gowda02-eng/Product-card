export type Currency = 'PKR' | 'USD';

const USD_RATE = 278; // 1 USD = 278 PKR

export function formatPrice(pkrAmount: number, currency: Currency): string {
  if (currency === 'USD') {
    const usd = pkrAmount / USD_RATE;
    return `$${usd.toFixed(0)}`;
  }
  return `Rs ${pkrAmount.toLocaleString('en-US')}`;
}

export function formatShortPrice(pkrAmount: number, currency: Currency): string {
  if (currency === 'USD') {
    const usd = pkrAmount / USD_RATE;
    return `$${usd.toFixed(2)}`;
  }
  return `Rs ${pkrAmount.toLocaleString('en-US')}`;
}
