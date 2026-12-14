export function slugify(value) {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function contentSlug(item, label) {
  const slug = item.slug ? String(item.slug).trim() : slugify(item[label] || '');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid ${label} slug "${slug}". Use lowercase letters, numbers, and hyphens.`);
  }
  return slug;
}
