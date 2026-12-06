export const formatSalary = (n) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);

// timeZone UTC so "2026-01-15" never shows as Jan 14 in Toronto
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : '');
