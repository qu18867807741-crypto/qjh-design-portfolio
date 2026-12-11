// Public files must also work below a GitHub Pages project path.
export function assetUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return value;
  return `${import.meta.env.BASE_URL}${value.slice(1)}`;
}
