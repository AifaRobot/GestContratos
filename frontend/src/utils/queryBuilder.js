export const buildQuery = (params) => {
  const query = Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== "")
    .map(([key, value]) =>
      Array.isArray(value)
        ? `${key}=${value.join(",")}`
        : `${key}=${encodeURIComponent(value)}`
    )
    .join("&");

  return query ? `?${query}` : "";
};
