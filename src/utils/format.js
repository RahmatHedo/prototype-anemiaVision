export function formatTanggal(value) {
  if (!value) return '-';
  const [datePart] = String(value).split(/[T ]/);
  const [year, month, day] = datePart.split('-');
  if (!year || !month || !day) return String(value);
  return `${day}/${month}/${year}`;
}

export function formatWaktu(value) {
  if (!value) return '';
  const parts = String(value).split(/[T ]/);
  return parts[1] ? parts[1].slice(0, 5) : '';
}

export function formatWaktuLengkap(value) {
  const time = formatWaktu(value);
  return `${formatTanggal(value)}${time ? ` ${time}` : ''}`;
}

export function formatPersen(value) {
  if (value === null || value === undefined) return '-';
  return `${Math.round(Number(value))}%`;
}

export function formatTanggalInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
