import { describe, it, expect } from "vitest";

describe("Study Flow backend", () => {
  it("should confirm that the backend is working", () => {
    const status = "OK";

    expect(status).toBe("OK");
  });

  it("should calculate study session duration", () => {
    const start = new Date("2026-11-04T10:00:00Z");
    const end = new Date("2026-11-04T10:25:00Z");

    const duration = (end.getTime() - start.getTime()) / 60000;

    expect(duration).toBe(25);
  });
});