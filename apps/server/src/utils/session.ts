import { config } from "../config.ts";
import crypto from "crypto";

export const SESSION_COOKIE = "league_secret";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function sign(payload: string): string {
  return crypto
    .createHmac("sha256", config.sessionSecret) //creating the hash authentication code  meaning the signature which we will comapre later
    .update(payload)
    .digest("base64url");
}

export function createSession(userId: string): string {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${userId}.${expiresAt}`; //this makes the round trip to the browser and server
  return `${payload}.${sign(payload)}`; //token 
}

export function verifySession(token: string | undefined): string | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [userId, expiresAt, givenSig] = parts as [string, string, string];

  const expectedSig = sign(`${userId}.${expiresAt}`); //recomputing it when we get the cookie from the client and then we compare it with the already computed givensig
  const given = Buffer.from(givenSig, "base64url");
  const expected = Buffer.from(expectedSig, "base64url");

  if (given.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(given, expected)) return null;

  //signature is authentic so now check if the session has expired or not
  const exp = Number(expiresAt);
  if (Number.isNaN(exp) || exp <= Date.now()) return null; //to check the exipry

  return userId; //to find which user it is
}
