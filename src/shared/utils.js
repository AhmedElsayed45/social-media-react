export const idOf = (value) => typeof value === 'object' && value ? (value._id || value.id) : value
export const arrayOf = (result, key) => { const data = result?.data ?? result; return Array.isArray(data) ? data : (data?.[key] ?? result?.[key] ?? []) }
export function cleanForm(form) {
  const data = new FormData(form);
  if (!data.get("image")?.size) data.delete("image");
  return data;
}
