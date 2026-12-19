import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createTectonic } from "../src/lib/latex/tectonic.js";

// A fake tectonic that takes a moment and fails, so no TeX install is needed.
const bin = join(mkdtempSync(join(tmpdir(), "rb-slow-tectonic-")), "tectonic");
writeFileSync(bin, '#!/bin/sh\nsleep 0.3\necho "error: main.tex:1: Boom"\nexit 1\n');
chmodSync(bin, 0o755);

describe("compile queue", () => {
  it("immediately frees a waiting place on abort", async () => {
    const compile = createTectonic({ bin, onlyCached: false, timeoutMs: 10_000, concurrency: 1, maxWaiting: 1 });
    const running = compile("running");
    const stale = new AbortController();
    const queued = compile("stale", stale.signal);
    stale.abort();
    await Promise.all([running, expect(queued).rejects.toBe(stale.signal.reason), compile("latest")]);
  });

  it("refuses a compile at once when the queue is full, instead of letting it wait into a timeout", async () => {
    const compile = createTectonic({ bin, onlyCached: false, timeoutMs: 10_000, concurrency: 1, maxWaiting: 1 });
    const running = compile("a");
    const queued = compile("b");
    await expect(compile("c")).rejects.toMatchObject({ code: "COMPILER_BUSY", status: 503 });
    expect((await running).ok).toBe(false);
    expect((await queued).ok).toBe(false);
  });
});
