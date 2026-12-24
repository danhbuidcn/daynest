import { describe, expect, it, jest } from "@jest/globals";

import { guessReceiptCategory } from "@/lib/receipt/category";

const rows: { category_id: string; spent_on: string }[] = [];
let failure = false;
const chain: Record<string, unknown> = {};
for (const m of ["select", "gte", "ilike", "order"]) chain[m] = () => chain;
chain.limit = () => (failure ? Promise.reject(new Error("offline")) : Promise.resolve({ data: rows, error: null }));
jest.mock("@/lib/supabase", () => ({ supabase: { from: () => chain } }));

import { escapeLike, historyCategory } from "@/features/receipt/api";

const cats = [
  { id: "g", name: "Đi chợ" },
  { id: "h", name: "Hẹn bạn" },
  { id: "m", name: "Thuốc" },
  { id: "c", name: "Cà phê" },
];

describe("guessReceiptCategory", () => {
  it("AC-R2: Co.opmart -> Đi chợ", () => {
    expect(guessReceiptCategory("SIEU THI Co.opmart Xa Lo Ha Noi", cats)).toBe("g");
  });
  it("matches a whole category name on the bill", () => {
    expect(guessReceiptCategory("NHÀ THUỐC LONG CHÂU", cats)).toBe("m");
  });
  it("matches an English category via the store keyword", () => {
    expect(guessReceiptCategory("PETROLIMEX 12", [{ id: "f", name: "Fuel" }])).toBe("f");
  });
  it("Highlands -> Cà phê", () => {
    expect(guessReceiptCategory("Highlands Coffee", cats)).toBe("c");
  });
  it("does not match inside a longer word", () => {
    expect(guessReceiptCategory("thuocla shop", cats)).toBeNull();
  });
  it("returns null when two names match", () => {
    expect(guessReceiptCategory("Thuốc và Đi chợ", cats)).toBeNull();
  });
  it("AC-R4: no matching category -> null", () => {
    expect(guessReceiptCategory("Co.opmart", [{ id: "x", name: "Học phí" }])).toBeNull();
    expect(guessReceiptCategory("", cats)).toBeNull();
  });
});

describe("historyCategory", () => {
  it("AC-R3: most frequent category wins", async () => {
    failure = false;
    rows.length = 0;
    rows.push({ category_id: "h", spent_on: "2026-12-20" }, { category_id: "c", spent_on: "2026-12-10" }, { category_id: "h", spent_on: "2026-12-01" });
    expect(await historyCategory("Highlands Coffee", cats)).toBe("h");
  });
  it("ties go to the newest", async () => {
    rows.length = 0;
    rows.push({ category_id: "c", spent_on: "2026-12-20" }, { category_id: "h", spent_on: "2026-12-10" });
    expect(await historyCategory("X", cats)).toBe("c");
  });
  it("ignores deleted categories", async () => {
    rows.length = 0;
    rows.push({ category_id: "gone", spent_on: "2026-12-20" }, { category_id: "h", spent_on: "2026-12-10" });
    expect(await historyCategory("X", cats)).toBe("h");
  });
  it("returns null on error or empty store", async () => {
    failure = true;
    expect(await historyCategory("X", cats)).toBeNull();
    expect(await historyCategory(null, cats)).toBeNull();
  });
  it("escapes like wildcards", () => {
    expect(escapeLike("50%_a\\")).toBe("50\\%\\_a\\\\");
  });
});
