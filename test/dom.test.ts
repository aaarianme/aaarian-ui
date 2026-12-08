import { describe, expect, it } from "vitest";
import { inertProps, safeHref } from "../src/dom";
import { buttonClassName } from "../src/ui";

describe("safeHref", () => {
  it("keeps web pages and paths on this site", () => {
    expect(safeHref("https://stockx.com/nike-dunk-low")).toBe("https://stockx.com/nike-dunk-low");
    expect(safeHref("http://example.com/a?b=1")).toBe("http://example.com/a?b=1");
    expect(safeHref("/catalog/1")).toBe("/catalog/1");
  });

  it("drops anything that isn't one", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref(" JavaScript:alert(1)")).toBeUndefined();
    expect(safeHref("data:text/html,<b>x</b>")).toBeUndefined();
    expect(safeHref("vbscript:msgbox(1)")).toBeUndefined();
    expect(safeHref("mailto:a@b.c")).toBeUndefined();
    expect(safeHref("")).toBeUndefined();
    expect(safeHref(null)).toBeUndefined();
    expect(safeHref(undefined)).toBeUndefined();
  });
});

describe("inertProps", () => {
  it("is inert only while hidden", () => {
    expect(inertProps(true)).toEqual({ inert: "" });
    expect(inertProps(false)).toEqual({});
  });
});

describe("buttonClassName", () => {
  it("is a Button's classes: its variant and size, with the caller's last", () => {
    const cls = buttonClassName({ variant: "danger", size: "sm", className: "w-full" });
    expect(cls).toContain("bg-rose-600");
    expect(cls).toContain("px-3");
    expect(cls.endsWith("w-full")).toBe(true);
    expect(buttonClassName()).toContain("bg-brand-500");
  });
});
