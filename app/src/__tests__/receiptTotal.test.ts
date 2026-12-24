import { describe, expect, it } from "@jest/globals";

import { toRows } from "@/lib/receipt/rows";
import { findTotal } from "@/lib/receipt/total";
import type { OcrWord } from "@/lib/receipt/types";

type Line = string | [string, string];
type Bill = {
  name: string;
  total: number | null;
  lines: Line[];
  tilt?: number;
};

// Lays a bill out like a thermal printer: label on the left, amount at the right edge.
function layout(lines: Line[], tilt = 0): OcrWord[] {
  const words: OcrWord[] = [];
  lines.forEach((line, i) => {
    const top = 30 + i * 34;
    const put = (text: string, left: number) =>
      words.push({
        text,
        left,
        top: top + left * tilt,
        width: text.length * 12,
        height: 24,
      });
    if (typeof line === "string") {
      line.split(" ").forEach((t, j) => put(t, 120 + j * 100));
    } else {
      line[0].split(" ").forEach((t, j) => put(t, 24 + j * 90));
      put(line[1], 480);
    }
  });
  return words;
}

const BILLS: Bill[] = [
  {
    name: "coopmart",
    total: 487500,
    lines: [
      "CO.OPMART NGUYEN DINH CHIEU",
      "MST: 0301175691",
      "DT: 028 3930 1234",
      "Số HĐ: 0012345 24/12/2026 14:32",
      ["Sữa tươi Vinamilk 1L x2", "64.000"],
      ["Gạo ST25 5kg", "185.000"],
      ["Thịt heo ba rọi", "238.500"],
      ["TỔNG CỘNG", "487.500"],
      ["TIỀN MẶT", "500.000"],
      ["TIỀN THỐI", "12.500"],
    ],
  },
  {
    name: "highlands",
    total: 59000,
    lines: [
      "HIGHLANDS COFFEE",
      "24/12/2026 08:15",
      ["Phin Sua Da (M)", "39.000"],
      ["Banh mi que", "20.000"],
      ["Total", "59.000"],
      ["Cash", "100.000"],
      ["Change", "41.000"],
    ],
  },
  {
    name: "evn",
    total: 1284360,
    lines: [
      "TỔNG CÔNG TY ĐIỆN LỰC TP.HCM",
      "Mã KH: PE0123456789",
      ["Điện tiêu thụ (kWh)", "412"],
      ["Thành tiền", "1.189.222"],
      ["Thuế GTGT 8%", "95.138"],
      ["Tổng cộng tiền thanh toán", "1.284.360"],
    ],
  },
  {
    name: "bachhoaxanh",
    total: 312000,
    lines: [
      "BÁCH HOÁ XANH",
      "Hotline 1900 1908",
      ["Rau muống", "15.000"],
      ["Cá basa", "98.000"],
      ["Dầu ăn 1L", "184.000"],
      ["Tạm tính", "332.000"],
      ["Giảm giá", "-20.000"],
      ["Khách phải trả", "312.000"],
    ],
  },
  {
    name: "circlek",
    total: 45000,
    lines: [
      "CIRCLE K VIETNAM",
      ["Mi ly", "15.000"],
      ["Nuoc suoi", "10.000"],
      ["Subtotal", "41.667"],
      ["VAT 8%", "3.333"],
      ["TOTAL", "45.000"],
      ["CASH", "50.000"],
      ["CHANGE", "5.000"],
    ],
  },
  {
    name: "phuclong",
    total: 118000,
    lines: [
      "PHÚC LONG COFFEE & TEA",
      ["Trà sữa Phúc Long L", "65.000"],
      ["Trà đào", "53.000"],
      ["Tổng tiền", "118.000"],
      ["Khách đưa", "200.000"],
      ["Tiền thừa", "82.000"],
    ],
  },
  {
    name: "winmart",
    total: 256400,
    lines: [
      "WINMART+ LE VAN SY",
      "MST 0104918404",
      ["Mì Hảo Hảo x10", "45.000"],
      ["Bột giặt OMO 3kg", "170.000"],
      ["Tổng thanh toán", "256.400"],
      ["Tiền mặt", "300.000"],
    ],
  },
  {
    name: "longchau",
    total: 182000,
    lines: [
      "NHÀ THUỐC FPT LONG CHÂU",
      ["Panadol Extra", "52.000"],
      ["Vitamin C 1000", "130.000"],
      ["Thanh toán", "182.000"],
    ],
  },
  {
    name: "quancom-k",
    total: 135000,
    lines: [
      "QUÁN CƠM BÌNH DÂN CÔ BA",
      ["Cơm sườn x2", "80.000"],
      ["Canh chua", "35.000"],
      ["Cộng", "135k"],
    ],
  },
  {
    name: "petrolimex",
    total: 100000,
    lines: [
      "PETROLIMEX CHXD SO 12",
      ["Xăng RON 95-III", "4,52 L"],
      ["Đơn giá", "22.120"],
      ["Thành tiền", "100.000"],
    ],
  },
  {
    name: "nolabel",
    total: null,
    lines: ["CỬA HÀNG TẠP HOÁ", ["Hàng", "200.000"], ["Hàng", "150.000"]],
  },
  {
    name: "coffeehouse",
    total: 90000,
    lines: [
      "THE COFFEE HOUSE",
      "Order #A1234 24/12/2026",
      ["Cà phê sữa đá", "45.000"],
      ["Bạc xỉu", "45.000"],
      ["Grand total", "90.000"],
      ["Paid by card", "90.000"],
    ],
  },
  {
    name: "coopmart-tilted",
    total: 487500,
    tilt: 0.05,
    lines: [
      "CO.OPMART NGUYEN DINH CHIEU",
      ["Gạo ST25 5kg", "185.000"],
      ["Thịt heo ba rọi", "238.500"],
      ["TỔNG CỘNG", "487.500"],
      ["TIỀN MẶT", "500.000"],
      ["TIỀN THỐI", "12.500"],
    ],
  },
  {
    name: "bhx-tilted",
    total: 312000,
    tilt: -0.04,
    lines: [
      "BÁCH HOÁ XANH",
      ["Cá basa", "98.000"],
      ["Tạm tính", "332.000"],
      ["Giảm giá", "-20.000"],
      ["Khách phải trả", "312.000"],
    ],
  },
  {
    name: "unaccented",
    total: 76000,
    lines: [
      "TIEM BANH",
      ["Banh kem", "70.000"],
      ["Tong cong", "76.000"],
      ["Tien mat", "100.000"],
    ],
  },
  {
    name: "vnd-suffix",
    total: 54000,
    lines: [
      "QUAN CHE",
      ["Che thai", "54.000 VND"],
      ["Tong tien", "54.000 VND"],
    ],
  },
  {
    name: "comma-sep",
    total: 1250000,
    lines: [
      "SIEU THI",
      ["Ao khoac", "1,250,000"],
      ["Total", "1,250,000"],
      ["Cash", "1,500,000"],
      ["Change", "250,000"],
    ],
  },
  {
    name: "two-totals",
    total: 88000,
    lines: [
      "TIEM NUOC",
      ["Tra dao", "44.000"],
      ["Tong cong", "44.000"],
      ["Tra vai", "44.000"],
      ["Tong cong", "88.000"],
    ],
  },
  {
    name: "weak-only",
    total: 60000,
    lines: ["TIEM CAT TOC", ["Cat", "60.000"], ["Thành tiền", "60.000"]],
  },
  {
    name: "free-three",
    total: 300000,
    lines: [
      "TAP HOA",
      ["Hàng", "300.000"],
      ["Hàng", "150.000"],
      ["Hàng", "50.000"],
      ["Hàng", "20.000"],
    ],
  },
  {
    name: "cash-only",
    total: null,
    lines: ["QUAN AN", "Cash 200.000", "Change 20.000"],
  },
  {
    name: "empty",
    total: null,
    lines: ["Cảm ơn quý khách", "24/12/2026 10:00"],
  },
];

describe("receipt total (bill set)", () => {
  const results = BILLS.map((b) => {
    const res = findTotal(toRows(layout(b.lines, b.tilt)));
    // Safe = filled with the right amount, or asked with the right amount among the choices; not filled when no total.
    const safe =
      b.total === null
        ? res.kind !== "ok"
        : (res.kind === "ok" && res.amount === b.total) ||
          (res.kind === "ask" && res.amounts.includes(b.total));
    const wrongFill = res.kind === "ok" && res.amount !== b.total;
    return { name: b.name, res, safe, wrongFill };
  });

  it("has at least 20 bills", () => {
    expect(BILLS.length).toBeGreaterThanOrEqual(20);
  });

  it("is right on at least 85% of bills", () => {
    const failed = results.filter((r) => !r.safe).map((r) => r.name);
    expect(failed).toEqual([]);
    expect(
      results.filter((r) => r.safe).length / results.length,
    ).toBeGreaterThanOrEqual(0.85);
  });

  it("never fills a wrong amount (cash / change)", () => {
    expect(results.filter((r) => r.wrongFill)).toEqual([]);
  });

  it("fills by itself when a strong label exists", () => {
    expect(
      findTotal(["TỔNG CỘNG 487.500", "TIỀN MẶT 500.000", "TIỀN THỐI 12.500"]),
    ).toEqual({ kind: "ok", amount: 487500 });
  });

  it("asks with at most 3 amounts, largest first, when no strong label", () => {
    expect(
      findTotal(["Hàng 200.000", "Hàng 150.000", "Hàng 50.000", "Hàng 20.000"]),
    ).toEqual({ kind: "ask", amounts: [200000, 150000, 50000] });
  });

  it("returns none without any amount", () => {
    expect(findTotal(["Cảm ơn quý khách"])).toEqual({ kind: "none" });
  });
});

describe("toRows", () => {
  it("joins label and amount on one row, left to right", () => {
    expect(toRows(layout([["TỔNG CỘNG", "487.500"]]))).toEqual([
      "TỔNG CỘNG 487.500",
    ]);
  });
  it("returns no rows for no words", () => {
    expect(toRows([])).toEqual([]);
  });
});
