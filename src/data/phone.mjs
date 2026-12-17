// Country dialling codes offered on the booking form, with the number of digits
// expected after the code. Used by the form (src/pages) and the booking API (functions/).
// Add a country by appending a line; `start` optionally restricts the first digit.

export const PHONE_COUNTRIES = [
  { iso: 'IN', name: 'India', dial: '91', min: 10, max: 10, start: '[6-9]', example: '98765 43210' },
  { iso: 'AE', name: 'UAE', dial: '971', min: 9, max: 9, start: '5', example: '50 123 4567' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '966', min: 9, max: 9, start: '5', example: '51 234 5678' },
  { iso: 'QA', name: 'Qatar', dial: '974', min: 8, max: 8, example: '3312 3456' },
  { iso: 'OM', name: 'Oman', dial: '968', min: 8, max: 8, example: '9212 3456' },
  { iso: 'KW', name: 'Kuwait', dial: '965', min: 8, max: 8, example: '5001 2345' },
  { iso: 'BH', name: 'Bahrain', dial: '973', min: 8, max: 8, example: '3600 1234' },
  { iso: 'US', name: 'USA / Canada', dial: '1', min: 10, max: 10, example: '201 555 0123' },
  { iso: 'GB', name: 'United Kingdom', dial: '44', min: 10, max: 10, start: '7', example: '7400 123456' },
  { iso: 'AU', name: 'Australia', dial: '61', min: 9, max: 9, start: '4', example: '412 345 678' },
  { iso: 'NZ', name: 'New Zealand', dial: '64', min: 8, max: 10, example: '21 123 4567' },
  { iso: 'SG', name: 'Singapore', dial: '65', min: 8, max: 8, example: '8123 4567' },
  { iso: 'MY', name: 'Malaysia', dial: '60', min: 9, max: 10, example: '12 345 6789' },
  { iso: 'DE', name: 'Germany', dial: '49', min: 10, max: 11, example: '1512 3456789' },
  { iso: 'FR', name: 'France', dial: '33', min: 9, max: 9, example: '6 12 34 56 78' },
  { iso: 'NP', name: 'Nepal', dial: '977', min: 10, max: 10, start: '9', example: '984 123 4567' },
  { iso: 'BD', name: 'Bangladesh', dial: '880', min: 10, max: 10, start: '1', example: '1812 345678' },
  { iso: 'LK', name: 'Sri Lanka', dial: '94', min: 9, max: 9, start: '7', example: '71 234 5678' },
];

export const digitsLabel = (c) => (c.min === c.max ? `${c.min}-digit` : `${c.min}–${c.max} digit`);

// Returns { e164, display } for a valid number, or null.
export function normalisePhone(iso, raw) {
  const c = PHONE_COUNTRIES.find((x) => x.iso === iso);
  if (!c || typeof raw !== 'string') return null;
  let d = raw.replace(/\D/g, '');
  // Accept numbers typed with the country code or a leading trunk 0.
  if (d.startsWith('00' + c.dial)) d = d.slice(2 + c.dial.length);
  else if (d.length > c.max && d.startsWith(c.dial)) d = d.slice(c.dial.length);
  if (d.length === c.max + 1 && d.startsWith('0')) d = d.slice(1);
  if (d.length < c.min || d.length > c.max) return null;
  if (c.start && !new RegExp('^' + c.start).test(d)) return null;
  return { e164: `+${c.dial}${d}`, display: `+${c.dial} ${d}` };
}
