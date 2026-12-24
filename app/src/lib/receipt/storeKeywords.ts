// `coffee` and `food` have no `expenses.suggested` key; category.ts adds their names by hand.
// Store-name keywords (accents and case folded) -> key of `expenses.suggested.<key>` in both locales.
export const STORE_KEYWORDS: Record<string, string[]> = {
  groceries: ['co.opmart', 'coopmart', 'coop mart', 'winmart', 'vinmart', 'bach hoa xanh', 'lotte mart', 'aeon', 'big c', 'sieu thi'],
  coffee: ['highlands', 'phuc long', 'the coffee house', 'starbucks', 'trung nguyen', 'cong ca phe', 'cafe', 'ca phe', 'coffee'],
  boba: ['tra sua', 'gongcha', 'gong cha', 'tocotoco', 'toco toco', 'koi the', 'phuc tra', 'the alley', 'bobapop', 'ding tea'],
  drinks: ['quan nhau', 'bia ', 'beer', 'oc '],
  electricity: ['evn', 'dien luc', 'tien dien'],
  water: ['cap nuoc', 'tien nuoc'],
  internet: ['fpt telecom', 'viettel internet', 'vnpt'],
  phone: ['viettel', 'vinaphone', 'mobifone', 'nap tien dien thoai'],
  fuel: ['petrolimex', 'pvoil', 'pv oil', 'xang dau', 'cay xang', 'shell', 'caltex'],
  parking: ['gui xe', 'bai do xe', 'parking'],
  medicine: ['nha thuoc', 'long chau', 'pharmacity', 'guardian', 'an khang', 'pharmacy'],
  health: ['benh vien', 'phong kham', 'nha khoa', 'hospital', 'clinic'],
  beauty: ['salon', 'spa ', 'nail', 'cat toc'],
  clothes: ['uniqlo', 'zara', 'h&m', 'canifa', 'ivy moda', 'yame'],
  entertainment: ['cgv', 'lotte cinema', 'galaxy cinema', 'bhd', 'karaoke'],
  travel: ['grab bike', 'be group', 'xanh sm', 'vietjet', 'vietnam airlines', 'bamboo airways', 'khach san', 'hotel', 'agoda', 'traveloka'],
};
