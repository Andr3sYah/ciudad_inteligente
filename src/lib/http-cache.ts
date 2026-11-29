export function jsonWithCache(data: unknown, maxAge: number, sharedMaxAge = maxAge) {
  return Response.json(data, {
    headers: { "Cache-Control": "public, max-age=" + maxAge + ", s-maxage=" + sharedMaxAge },
  });
}
