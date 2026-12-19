import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/config/env.js", async (original) => ({
  env: { ...(await original<typeof import("../src/config/env.js")>()).env, NODE_ENV: "production" },
}));
vi.mock("../src/db/index.js", () => ({ db: {} }));
const latest = vi.hoisted(() => vi.fn());
vi.mock("../src/lib/storage.js", () => ({ storage: { latest } }));
const sendEmail = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("../src/lib/email.js", () => ({ sendEmail }));
vi.mock("../src/lib/analytics.js", () => ({ captureError: vi.fn() }));

const { checkBackupAge } = await import("../src/jobs/maintenance.js");
const hoursAgo = (hours: number) => ({ key: "k", sizeBytes: 1, modifiedAt: new Date(Date.now() - hours * 3_600_000) });

describe("backup age check", () => {
  beforeEach(() => sendEmail.mockClear());

  it("stays quiet while the newest backup is under 26 hours old", async () => {
    latest.mockResolvedValue(hoursAgo(20));
    await checkBackupAge();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("emails an admin when the newest backup is older, or there is none", async () => {
    latest.mockResolvedValue(hoursAgo(30));
    await checkBackupAge();
    latest.mockResolvedValue(null);
    await checkBackupAge();
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });
});
