import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";

const sent: Record<string, unknown>[] = [];
vi.mock("../src/lib/analytics.js", () => ({
  trackServer: (_: string, props: Record<string, unknown>) => sent.push(props),
  captureError: () => {},
}));
const { recordStep, requestMetrics, timed } = await import("../src/middleware/request-metrics.js");

describe("request step timings", () => {
  it("adds the time of steps inside a request to its api_request event", async () => {
    const res = Object.assign(new EventEmitter(), { statusCode: 500 });
    const req = {
      path: "/v1/previews",
      method: "POST",
      route: { path: "/previews" },
      baseUrl: "/v1",
      originalUrl: "/v1/previews",
      user: { id: "user_1" },
    };
    await new Promise<void>((resolve) =>
      requestMetrics(req as never, res as never, async () => {
        await timed("compile_ms", () => new Promise((r) => setTimeout(r, 20)));
        recordStep("ai_ms", 5);
        recordStep("ai_ms", 7);
        recordStep("compile_cached", false);
        resolve();
      }),
    );
    res.emit("finish");
    expect(sent[0]).toMatchObject({ route: "/v1/previews", ai_ms: 12, compile_cached: false, user_id: "user_1" });
    expect(sent[0]!.compile_ms).toBeGreaterThanOrEqual(19);
  });
});

describe("routePattern", async () => {
  const { routePattern } = await import("../src/middleware/request-metrics.js");
  it("adds the /v1 mount once, even for routes that carry it in their own path", () => {
    const req = (path: string, originalUrl: string) => ({ route: { path }, baseUrl: "", originalUrl }) as never;
    expect(routePattern(req("/resumes/:resumeId", "/v1/resumes/1"))).toBe("/v1/resumes/:resumeId");
    expect(routePattern(req("/v1/webhooks/dodo", "/v1/webhooks/dodo"))).toBe("/v1/webhooks/dodo");
  });
});

describe("error details on api_request", () => {
  it("records the error code and which fields failed, without the values", async () => {
    const { errorHandler } = await import("../src/middleware/error-handler.js");
    const { ValidationError } = await import("../src/lib/errors.js");
    sent.length = 0;
    const res = Object.assign(new EventEmitter(), {
      locals: {},
      statusCode: 200,
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json() {},
    });
    const req = {
      path: "/v1/previews",
      method: "POST",
      route: { path: "/previews" },
      baseUrl: "/v1",
      originalUrl: "/v1/previews",
    };
    await new Promise<void>((resolve) =>
      requestMetrics(req as never, res as never, () => {
        errorHandler(
          new ValidationError([
            { location: "body", path: "content.experience.0.url", message: "Invalid URL" },
            { location: "body", path: "content.experience.3.url", message: "Invalid URL" },
            { location: "body", path: "content.basics.email", message: "Invalid email" },
          ]),
          req as never,
          res as never,
          () => {},
        );
        resolve();
      }),
    );
    res.emit("finish");
    expect(sent[0]).toMatchObject({
      status: 400,
      error_code: "VALIDATION_ERROR",
      error_fields: "content.experience.*.url, content.basics.email",
    });
  });
});
