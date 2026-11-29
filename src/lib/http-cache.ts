export function jsonWithCache(
  data: unknown,
  maxAge: number,
  sharedMaxAge = maxAge,
  staleWhileRevalidate = 0,
) {
  const staleDirective = staleWhileRevalidate > 0
    ? ", stale-while-revalidate=" + staleWhileRevalidate
    : "";
  return Response.json(data, {
    headers: {
      "Cache-Control": "public, max-age=" + maxAge + ", s-maxage=" + sharedMaxAge + staleDirective,
    },
  });
}
