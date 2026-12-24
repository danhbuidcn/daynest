import { describe, expect, it } from "@jest/globals";

import { findDate, findStore } from "@/lib/receipt/meta";

const today = new Date(2026, 11, 24);

describe("findDate", () => {
  it("reads dd/mm/yyyy", () => {
    expect(findDate(["Ngay: 20/12/2026 10:30"], today)).toBe("2026-12-20");
  });
  it("reads dd-mm-yy", () => {
    expect(findDate(["Ngày 05-12-26"], today)).toBe("2026-12-05");
  });
  it("rejects a future date", () => {
    expect(findDate(["25/12/2026"], today)).toBeNull();
  });
  it("rejects a date older than 30 days", () => {
    expect(findDate(["23/11/2026"], today)).toBeNull();
  });
  it("accepts exactly 30 days and today", () => {
    expect(findDate(["24/11/2026"], today)).toBe("2026-11-24");
    expect(findDate(["24/12/2026"], today)).toBe("2026-12-24");
  });
  it("rejects an impossible date and takes the next valid row", () => {
    expect(findDate(["31/02/2026", "Ngay 10/12/2026"], today)).toBe("2026-12-10");
  });
  it("returns null with no date", () => {
    expect(findDate(["Tong 127.500"], today)).toBeNull();
  });
});

describe("findStore", () => {
  it("takes the first row with letters", () => {
    expect(findStore(["WINMART", "MST: 0104918404", "Tong 127.500"])).toBe("WINMART");
  });
  it("skips tax code, phone and date rows", () => {
    expect(
      findStore(["MST 0104918404", "ĐT: 0901234567", "20/12/2026", "Highlands Coffee"]),
    ).toBe("Highlands Coffee");
  });
  it("skips rows with fewer than 3 letters", () => {
    expect(findStore(["12", "AB", "Co.opmart"])).toBe("Co.opmart");
  });
  it("returns null when nothing fits", () => {
    expect(findStore(["123456", "20/12/2026"])).toBeNull();
  });
});
