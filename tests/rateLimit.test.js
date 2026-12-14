import { describe, it, expect } from "vitest";
import { checkRateLimit } from "../lib/rateLimit.js";

describe("checkRateLimit", () => {
  it("allows up to limit calls and blocks the (limit + 1)-th call", () => {
    const key = `test-limit-${Date.now()}`;
    for (let i = 0; i < 3; i++) {
      const res = checkRateLimit(key, { limit: 3, windowMs: 60_000 });
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(2 - i);
    }

    const blocked = checkRateLimit(key, { limit: 3, windowMs: 60_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("isolates limits across different keys", () => {
    const keyA = `test-a-${Date.now()}`;
    const keyB = `test-b-${Date.now()}`;

    checkRateLimit(keyA, { limit: 1, windowMs: 60_000 });
    const blockedA = checkRateLimit(keyA, { limit: 1, windowMs: 60_000 });
    const allowedB = checkRateLimit(keyB, { limit: 1, windowMs: 60_000 });

    expect(blockedA.allowed).toBe(false);
    expect(allowedB.allowed).toBe(true);
  });
});
