import { describe, expect, test } from "vitest";
import { plural } from "@/lib/plural";

describe("plural", () => {
  test("1 → noc", () => {
    expect(plural(1, "noc", "noce", "nocy")).toBe("noc");
  });

  test("2 → noce", () => {
    expect(plural(2, "noc", "noce", "nocy")).toBe("noce");
  });

  test("5 → nocy", () => {
    expect(plural(5, "noc", "noce", "nocy")).toBe("nocy");
  });

  test("12 → nocy, a nie noce", () => {
    expect(plural(12, "noc", "noce", "nocy")).toBe("nocy");
  });

  test("22 → noce", () => {
    expect(plural(22, "noc", "noce", "nocy")).toBe("noce");
  });
});
