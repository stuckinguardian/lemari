/**
 * Format angka menjadi mata uang Rupiah standar Indonesia (contoh: Rp 125.000).
 */
export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const absFormatted = formatNumberID(Math.abs(rounded));
  return rounded < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

/**
 * Format bilangan bulat dengan pemisah ribuan titik (contoh: 2.700).
 */
export function formatNumberID(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const digits = Math.abs(rounded).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${grouped}`;
}
