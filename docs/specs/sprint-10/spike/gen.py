# Generates synthetic VN receipts: two columns (label left, amount right), like thermal printers.
import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]
F = '/usr/share/fonts/truetype/dejavu/'
R = [
 ('r01-coopmart', 'groceries', 487500, ['CO.OPMART NGUYEN DINH CHIEU', 'MST: 0301175691', 'DT: 028 3930 1234', 'Số HĐ: 0012345   24/12/2026 14:32', '-', ('Sữa tươi Vinamilk 1L x2', '64.000'), ('Gạo ST25 5kg', '185.000'), ('Thịt heo ba rọi', '238.500'), '-', ('TỔNG CỘNG', '487.500'), ('TIỀN MẶT', '500.000'), ('TIỀN THỐI', '12.500')]),
 ('r02-highlands', 'coffee', 59000, ['HIGHLANDS COFFEE', '135 Hai Ba Trung, Q1', '24/12/2026 08:15', '-', ('Phin Sua Da (M)', '39.000'), ('Banh mi que', '20.000'), '-', ('Total', '59.000'), ('Cash', '100.000'), ('Change', '41.000')]),
 ('r03-evn', 'electricity', 1284360, ['TỔNG CÔNG TY ĐIỆN LỰC TP.HCM', 'HOÁ ĐƠN GIÁ TRỊ GIA TĂNG (TIỀN ĐIỆN)', 'Kỳ: 11/2026   Ngày 05/12/2026', 'Mã KH: PE0123456789', ('Điện tiêu thụ (kWh)', '412'), ('Thành tiền', '1.189.222'), ('Thuế GTGT 8%', '95.138'), ('Tổng cộng tiền thanh toán', '1.284.360')]),
 ('r04-bachhoaxanh', 'groceries', 312000, ['BÁCH HOÁ XANH', 'Hotline 1900 1908', '23/12/2026 19:02', ('Rau muống', '15.000'), ('Cá basa', '98.000'), ('Trứng gà 10', '35.000'), ('Dầu ăn 1L', '184.000'), ('Tạm tính', '332.000'), ('Giảm giá', '-20.000'), ('Khách phải trả', '312.000')]),
 ('r05-circlek', None, 45000, ['CIRCLE K VIETNAM', 'Store 1023', '24/12/2026 22:40', ('Mi ly', '15.000'), ('Nuoc suoi', '10.000'), ('Xuc xich', '20.000'), ('Subtotal', '41.667'), ('VAT 8%', '3.333'), ('TOTAL', '45.000'), ('CASH', '50.000'), ('CHANGE', '5.000')]),
 ('r06-phuclong', 'boba', 118000, ['PHÚC LONG COFFEE & TEA', '24/12/2026 15:20', ('Trà sữa Phúc Long L', '65.000'), ('Trà đào', '53.000'), ('Tổng tiền', '118.000'), ('Khách đưa', '200.000'), ('Tiền thừa', '82.000')]),
 ('r07-winmart', 'groceries', 256400, ['WINMART+ LE VAN SY', 'MST 0104918404', '22/12/2026 18:11', ('Mì Hảo Hảo x10', '45.000'), ('Nước mắm Nam Ngư', '41.400'), ('Bột giặt OMO 3kg', '170.000'), ('Tổng thanh toán', '256.400'), ('Tiền mặt', '300.000')]),
 ('r08-longchau', 'medicine', 182000, ['NHÀ THUỐC FPT LONG CHÂU', '24/12/2026 10:05', ('Panadol Extra', '52.000'), ('Vitamin C 1000', '130.000'), ('Thanh toán', '182.000')]),
 ('r09-quancom', None, 135000, ['QUÁN CƠM BÌNH DÂN CÔ BA', ('Cơm sườn x2', '80.000'), ('Canh chua', '35.000'), ('Trà đá x2', '20.000'), ('Cộng', '135k')]),
 ('r10-petrolimex', 'fuel', 100000, ['PETROLIMEX CHXD SO 12', '24/12/2026 07:30', ('Xăng RON 95-III', '4,52 L'), ('Đơn giá', '22.120'), ('Thành tiền', '100.000')]),
 ('r11-nolabel', None, None, ['CỬA HÀNG TẠP HOÁ', ('Hàng', '200.000'), ('Hàng', '150.000')]),
 ('r12-thecoffeehouse', 'coffee', 90000, ['THE COFFEE HOUSE', 'Order #A1234  24/12/2026', ('Cà phê sữa đá', '45.000'), ('Bạc xỉu', '45.000'), ('Grand total', '90.000'), ('Paid by card', '90.000')]),
]
def draw(lines, font, w=640):
    h = 60 + 34 * len(lines); im = Image.new('L', (w, h), 250); d = ImageDraw.Draw(im); y = 30
    for l in lines:
        if l == '-': d.line((20, y + 14, w - 20, y + 14), fill=80)
        elif isinstance(l, tuple):
            d.text((24, y), l[0], font=font, fill=20); tw = d.textlength(l[1], font=font); d.text((w - 24 - tw, y), l[1], font=font, fill=20)
        else: d.text(((w - d.textlength(l, font=font)) / 2, y), l, font=font, fill=20)
        y += 34
    return im
meta = []
mono = ImageFont.truetype(F + 'DejaVuSansMono.ttf', 22); sans = ImageFont.truetype(F + 'DejaVuSans.ttf', 22); serif = ImageFont.truetype(F + 'DejaVuSerif.ttf', 22)
for i, (name, cat, total, lines) in enumerate(R):
    im = draw(lines, serif if name == 'r09-quancom' else (mono if i % 2 else sans))
    if name == 'r09-quancom': im = im.rotate(3, expand=True, fillcolor=250)
    im.convert('RGB').save(f'{OUT}/{name}.jpg', quality=70); meta.append({'file': name, 'category': cat, 'total': total})
# Degraded copies: blur, rotation, low contrast — like a hand-held phone shot.
src = draw(R[0][3], sans)
src.filter(ImageFilter.GaussianBlur(6)).convert('RGB').save(f'{OUT}/r13-blur.jpg', quality=70); meta.append({'file': 'r13-blur', 'category': None, 'total': None, 'expectFail': True})
src.rotate(5, expand=True, fillcolor=250).filter(ImageFilter.GaussianBlur(1)).convert('RGB').save(f'{OUT}/r14-coopmart-tilted.jpg', quality=60); meta.append({'file': 'r14-coopmart-tilted', 'category': 'groceries', 'total': 487500})
draw(R[3][3], mono).point(lambda p: 120 + p * 0.4).convert('RGB').save(f'{OUT}/r15-bhx-faded.jpg', quality=60); meta.append({'file': 'r15-bhx-faded', 'category': 'groceries', 'total': 312000})
json.dump(meta, open(f'{OUT}/meta.json', 'w'), ensure_ascii=False, indent=1)
print(len(meta), 'images')
