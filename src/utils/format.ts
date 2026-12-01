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

const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

/**
 * Format timestamp ISO menjadi tanggal singkat Bahasa Indonesia (contoh: 1 Des 2026).
 */
export function formatShortDateID(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  const day = date.getDate();
  const month = SHORT_MONTHS_ID[date.getMonth()] ?? '';
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}
