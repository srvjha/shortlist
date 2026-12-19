import { describe, expect, it, vi } from "vitest";
import { launchOffer } from "../src/modules/billing/dodo.js";

const ends = new Date("2027-01-31T23:59:59+05:30");
const config = {
  LAUNCH_OFFER_CODE: "LAUNCH50",
  LAUNCH_OFFER_PERCENT: 50,
  LAUNCH_OFFER_MONTHS: 3,
  LAUNCH_OFFER_ENDS: ends,
};

describe("launchOffer", () => {
  it("halves both prices while it runs", () => {
    expect(launchOffer(config, new Date("2026-12-20"))).toEqual({
      code: "LAUNCH50",
      percent: 50,
      months: 3,
      endsAt: ends,
      pro: 600,
      lifetime: 4_500,
    });
  });
  it("ends at the end date", () => {
    expect(launchOffer(config, new Date("2027-02-01"))).toBeNull();
  });
  it("is off unless code, percent and end date are all set", () => {
    expect(launchOffer({ ...config, LAUNCH_OFFER_CODE: undefined })).toBeNull();
    expect(launchOffer({ ...config, LAUNCH_OFFER_PERCENT: undefined })).toBeNull();
    expect(launchOffer({ ...config, LAUNCH_OFFER_ENDS: undefined })).toBeNull();
  });
});

describe("LAUNCH_OFFER_ENDS", () => {
  it("reads a bare date as the end of that day in India", async () => {
    vi.stubEnv("LAUNCH_OFFER_ENDS", "2027-01-31");
    vi.resetModules();
    const { env } = await import("../src/config/env.js");
    expect(env.LAUNCH_OFFER_ENDS).toEqual(new Date("2027-01-31T23:59:59+05:30"));
    vi.unstubAllEnvs();
  });
});
