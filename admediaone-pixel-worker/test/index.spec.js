import { env, SELF } from "cloudflare:test";
import { describe, it, expect } from "vitest";

describe("AdMediaOne Pixel Worker", () => {
  it("returns the worker health response", async () => {
    const response = await SELF.fetch("https://example.com/");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      worker: "admediaone-pixel",
      status: "running"
    });
  });

  it("atomically enforces a campaign daily cap under concurrent requests", async () => {
    const key = `daily-cap-test-${crypto.randomUUID()}`;
    const id = env.CAMPAIGN_COUNTER.idFromName(key);
    const stub = env.CAMPAIGN_COUNTER.get(id);

    const consume = () => stub.fetch(
      "https://campaign-counter/consume",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daily_cap: 2 })
      }
    );

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => consume())
    );
    const results = await Promise.all(
      responses.map(response => response.json())
    );

    const allowed = results.filter(result => result.allowed);
    const denied = results.filter(result => !result.allowed);

    expect(allowed).toHaveLength(2);
    expect(allowed.map(result => result.count).sort()).toEqual([1, 2]);
    expect(denied).toHaveLength(8);
    expect(denied.every(result => result.count === 2)).toBe(true);
  });

  it("rejects an invalid daily cap", async () => {
    const id = env.CAMPAIGN_COUNTER.idFromName(
      `invalid-cap-test-${crypto.randomUUID()}`
    );
    const stub = env.CAMPAIGN_COUNTER.get(id);

    const response = await stub.fetch(
      "https://campaign-counter/consume",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daily_cap: 0 })
      }
    );

    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe("invalid_daily_cap");
  });
});
