import { describe, expect, it } from '@jest/globals';

import { MAX_AMOUNT } from '@/lib/expenses';
import { guessCategory, parseSpokenExpense } from '@/lib/spokenAmount';

const cats = [
  { id: 'food', name: 'Ăn uống' },
  { id: 'fuel', name: 'Xăng' },
  { id: 'coffee', name: 'Cà phê' },
  { id: 'home', name: 'Tiền nhà' },
];

const parse = (t: string) => parseSpokenExpense(t, []);

describe('parseSpokenExpense: amount and note', () => {
  const cases: [string, number | null, string][] = [
    ['cà phê 35 nghìn', 35000, 'cà phê'],
    ['bánh mì 20 ngàn', 20000, 'bánh mì'],
    ['đổ xăng 50k', 50000, 'đổ xăng'],
    ['tiền nhà 1 triệu 2', 1200000, 'tiền nhà'],
    ['học phí 3 triệu 500', 3500000, 'học phí'],
    ['1 triệu rưỡi tiền điện', 1500000, 'tiền điện'],
    ['ăn trưa 45.000 đồng', 45000, 'ăn trưa'],
    ['grab 1.250.000', 1250000, 'grab'],
    ['ăn sáng ba mươi nghìn', 30000, 'ăn sáng'],
    ['phở năm mươi lăm nghìn', 55000, 'phở'],
    ['quà 2 củ', 2000000, 'quà'],
    ['trà sữa 2 lít', 200000, 'trà sữa'],
    ['taxi 2 trăm nghìn', 200000, 'taxi'],
    ['coffee 35 thousand', 35000, 'coffee'],
    ['groceries 1 million 2', 1200000, 'groceries'],
    ['cà phê 35', 35000, 'cà phê'],
    ['mua sách', null, 'mua sách'],
    ['', null, ''],
    ['tiền điện tháng 12 800 nghìn', 800000, 'tiền điện tháng 12'],
    ['vé xem phim 2 vé 90 nghìn', 90000, 'vé xem phim 2 vé'],
    ['2 cốc cà phê 70 nghìn', 70000, '2 cốc cà phê'],
    ['điện 1 triệu 250 nghìn', 1250000, 'điện'],
    ['điện thoại 12 triệu 990 nghìn', 12990000, 'điện thoại'],
    ['sách 1tr2', 1200000, 'sách'],
    ['thuốc 1 triệu 05', 1050000, 'thuốc'],
    ['snacks 20,000 dong', 20000, 'snacks'],
    ['grab 1.5 triệu', 1500000, 'grab'],
    ['grab 1,2 triệu', 1200000, 'grab'],
    ['xe máy 25 triệu rưỡi', 25500000, 'xe máy'],
    ['ăn tối 1 trăm rưỡi nghìn', 150000, 'ăn tối'],
    ['gửi xe 5', 5000, 'gửi xe'],
    ['tip 500', 500000, 'tip'],
    ['coffee 5 dollars', 5000, 'coffee'],
    ['lunch twenty five thousand', 25000, 'lunch'],
    ['rent 2 million', 2000000, 'rent'],
    ['ăn tối 45000đ', 45000, 'ăn tối'],
    ['hai trăm năm mươi nghìn tiền chợ', 250000, 'tiền chợ'],
    ['mười lăm nghìn gửi xe', 15000, 'gửi xe'],
    ['ba triệu năm trăm tiền học', 3500000, 'tiền học'],
    ['Cà Phê 35K.', 35000, 'Cà Phê'],
  ];
  it.each(cases)('%s', (text, amount, note) => {
    expect(parse(text)).toEqual({ amount, note, categoryId: null });
  });

  it('ignores bare word numbers without a unit', () => {
    expect(parse('đi chơi ba người').amount).toBeNull();
  });

  it('returns no amount outside 1..MAX_AMOUNT', () => {
    expect(parse('mua nhà 999 tỷ').amount).toBeNull();
    expect(parse('mua nhà 999 tỷ').note).toBe('mua nhà 999 tỷ');
    expect(parse('lì xì 0').amount).toBeNull();
    expect(parse(`x ${MAX_AMOUNT}`).amount).toBe(MAX_AMOUNT);
  });

  it('caps the note at 200 characters', () => {
    expect(parse('a'.repeat(300) + ' 5k').note).toHaveLength(200);
  });
});

describe('category guess', () => {
  it('picks the one category whose name is in the note', () => {
    expect(parseSpokenExpense('đổ xăng 50k', cats).categoryId).toBe('fuel');
    expect(parseSpokenExpense('tien nha 3 triệu', cats).categoryId).toBe('home');
  });
  it('picks a category whose name contains the whole note', () => {
    expect(guessCategory('uống', cats)).toBe('food');
  });
  it('leaves it empty when none or several match', () => {
    expect(parseSpokenExpense('mua sách 30k', cats).categoryId).toBeNull();
    expect(guessCategory('ăn uống cà phê', cats)).toBeNull();
    expect(guessCategory('', cats)).toBeNull();
  });
});
