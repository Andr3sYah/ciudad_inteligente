import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

export function isAuthorized(request: Request, secret: string) {
  const authorization = request.headers.get("authorization");
  return authorization !== null && timingSafeEqual(digest(authorization), digest("Bearer " + secret));
}
