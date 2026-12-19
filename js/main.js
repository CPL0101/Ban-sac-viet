/* =========================================================================
   BẢN SẮC VIỆT Coffee — main.js
   Một file JavaScript duy nhất cho cả 5 trang (Vanilla JS, ES6+)
   -------------------------------------------------------------------------
   MỤC LỤC
   00. Tiện ích chung (helpers)
   01. Dữ liệu: món & hạt (PRODUCTS) & 5 tâm trạng (MOODS)
   02. Từ điển song ngữ: UI (chuỗi do JS sinh ra) & EN (nội dung tĩnh data-i18n)
   03. Trạng thái & localStorage
   04. Chèn thành phần dùng chung: Cart Drawer, Modal món, Modal thanh toán, Toast
   05. Chuyển đổi ngôn ngữ VI | EN
   06. Header, menu mobile, scroll-top, hiệu ứng xuất hiện, ảnh dự phòng
   07. Thẻ sản phẩm & Sản phẩm nổi bật (index.html)
   08. Modal chi tiết món
   09. Giỏ hàng (Cart Drawer)
   10. Thanh toán (Checkout)
   11. Trang Thực đơn (menu.html): tâm trạng, tìm kiếm, sắp xếp
   12. Trang Khám phá (detail.html): sub-nav, thanh chỉ số, audio
   13. Trang Liên hệ (contact.html): kiểm tra form
   14. Khởi chạy
   Mọi hàm theo trang đều kiểm tra phần tử DOM tồn tại trước khi chạy,
   nên không phát sinh lỗi null ở Console trên bất kỳ trang nào.
   ========================================================================= */

'use strict';

document.documentElement.classList.add('js');

/* ===== 00. HELPERS ===== */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const FALLBACK_IMG = 'assets/images/fallback.svg';
const SHIPPING_FEE = 15000;
const FREE_SHIP_FROM = 100000;
const VOUCHERS = { BANSAC10: 0.1 };
const STORAGE_KEYS = {
  lang: 'bsv_lang',
  cart: 'bsv_cart',
  note: 'bsv_order_note',
  orderType: 'bsv_order_type'
};

/** Định dạng tiền: 35000 -> "35.000đ" */
const formatPrice = (value) => `${Math.round(value).toLocaleString('vi-VN')}đ`;

/** Chống chèn mã HTML khi hiển thị nội dung người dùng nhập */
const escapeHtml = (text = '') =>
  String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

/** Bỏ dấu tiếng Việt để tìm kiếm: "Cà phê Muối" -> "ca phe muoi" */
const normalize = (text = '') =>
  String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().trim();

const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      /* localStorage có thể bị chặn ở chế độ riêng tư — bỏ qua an toàn */
    }
  }
};

const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 19v2H6"/></svg>',
  cup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/><path d="M3 22h16"/></svg>',
  bike: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="17.5" r="3"/><circle cx="18.5" cy="17.5" r="3"/><path d="M5.5 17.5L9 9h5l4.5 8.5M14 9l-2.5 8.5h-6"/><path d="M8 6h3"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
};

/* ===== 01. DỮ LIỆU ===== */
const CATEGORIES = {
  1: { vi: 'Cà phê Truyền Thống', en: 'Traditional Vietnamese Coffee' },
  2: { vi: 'Thức Uống Sáng Tạo Bản Địa', en: 'Local Signature Creations' },
  3: { vi: 'Pha Máy & Ủ Lạnh Hạt Việt', en: 'Espresso & Cold Brew' },
  4: { vi: 'Hạt Cà Phê Rang Mộc', en: 'Roasted Coffee Beans' }
};

/* Các độ xay cho sản phẩm hạt cà phê */
const GRINDS = ['whole', 'phin', 'espresso'];

const BADGES = {
  signature: { vi: 'Signature Việt', en: 'Vietnamese Signature', tone: '' },
  best: { vi: 'Best-seller', en: 'Best-seller', tone: 'accent' },
  beginner: { vi: 'Phù hợp người mới', en: 'Beginner-friendly', tone: 'accent' },
  heritage: { vi: 'Di sản ẩm thực', en: 'Culinary Heritage', tone: '' },
  cool: { vi: 'Giải nhiệt', en: 'Refreshing', tone: 'accent' },
  light: { vi: 'Thanh nhẹ', en: 'Light & Bright', tone: 'accent' },
  new: { vi: 'Mới', en: 'New', tone: '' },
  balance: { vi: 'Cân bằng', en: 'Balanced', tone: 'accent' }
};

const PRODUCTS = [
  {
    id: 'den-phin',
    cat: 1,
    img: 'assets/images/menu/mon-1.jpg',
    name: { vi: 'Cà phê Đen', en: 'Black Coffee' },
    prices: { M: 35000, L: 42000 },
    badges: ['best'],
    profile: { bitter: 4, acid: 1, sweet: 3, body: 5 },
    sweetType: 'after',
    bean: { vi: '100% Fine Robusta Honey Krông Năng, rang đậm vừa: đậm đà, thơm cacao/socola đen, hậu ngọt sâu.', en: '100% Honey-processed Fine Robusta from Krong Nang, medium-dark roast: bold, with cocoa/dark chocolate aroma and a deep sweet finish.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Hạt Fine Robusta chế biến Honey từ vùng Krông Năng, Đắk Lắk — nơi đất đỏ bazan cho hạt chắc, đậm và hậu ngọt như mật mía. Rang Đậm vừa để giữ nốt cacao và socola đen đặc trưng.',
      en: 'Honey-processed Fine Robusta from Krong Nang, Dak Lak — where red basalt soil yields dense beans with a deep, molasses-like sweet finish. Medium-dark roasted to keep its signature cocoa and dark chocolate notes.'
    },
    howTo: {
      vi: 'Đợi phin nhỏ giọt hết (4–5 phút), nhấp một ngụm nguyên bản trước khi thêm đá để cảm nhận độ đậm, sau đó khuấy nhẹ với đá.',
      en: 'Wait for the phin to finish dripping (4–5 minutes), take one sip neat to feel its intensity, then stir gently over ice.'
    },
    tags: 'den da dang dam robusta black bold strong phin'
  },
  {
    id: 'sua-da',
    cat: 1,
    img: 'assets/images/menu/mon-2.jpg',
    name: { vi: 'Cà phê Sữa Đá', en: 'Iced Milk Coffee' },
    prices: { M: 39000, L: 45000 },
    badges: ['best'],
    profile: { bitter: 3, acid: 1, sweet: 4, body: 4 },
    sweetType: 'creamy',
    bean: { vi: '80% Fine Robusta + 20% Arabica (rang đậm): vị đậm kiểu Sài Gòn xưa, thơm và quyện đều với sữa đặc.', en: '80% Fine Robusta + 20% Arabica (dark roast): bold old-Saigon style, fragrant and blending evenly with condensed milk.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Công thức phối trộn kiểu Sài Gòn xưa: 80% Fine Robusta Đắk Lắk cho độ đậm, 20% Arabica Cầu Đất cho hương thơm. Rang Đậm để hòa quyện trọn vẹn cùng sữa đặc.',
      en: 'An old-Saigon blend: 80% Dak Lak Fine Robusta for strength and 20% Cau Dat Arabica for aroma. Dark roasted to marry perfectly with sweetened condensed milk.'
    },
    howTo: {
      vi: 'Khuấy đều cà phê với sữa đặc trước khi rót vào ly đá, uống trong 15 phút đầu khi đá chưa tan để giữ vị đậm.',
      en: 'Stir the coffee with condensed milk before pouring over ice, and enjoy within 15 minutes before the ice dilutes it.'
    },
    tags: 'sua dac milk iced condensed sai gon ca phe sua'
  },
  {
    id: 'bac-xiu',
    cat: 1,
    img: 'assets/images/menu/mon-3.jpg',
    name: { vi: 'Bạc Xỉu', en: 'Bac Xiu' },
    prices: { M: 42000, L: 49000 },
    badges: ['beginner'],
    profile: { bitter: 1, acid: 1, sweet: 5, body: 2 },
    sweetType: 'creamy',
    bean: { vi: 'Fine Robusta Đắk Lắk rang vừa hòa cùng sữa đặc và sữa tươi thành 3 tầng rõ nét — dịu nhẹ, dễ uống.', en: 'Medium-roast Dak Lak Fine Robusta with condensed milk and fresh milk in 3 distinct layers — gentle and easy to drink.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Ba tầng rõ nét: sữa đặc dưới đáy, sữa tươi ở giữa và một lớp cà phê phin rang Vừa phía trên — món “nhập môn” dịu nhẹ của người Sài Gòn.',
      en: 'Three distinct layers: condensed milk at the bottom, fresh milk in the middle and a medium-roast phin shot on top — Saigon’s gentle “first coffee”.'
    },
    howTo: {
      vi: 'Ngắm ba tầng màu trước, sau đó khuấy đều từ đáy lên để sữa và cà phê hòa quyện.',
      en: 'Admire the three layers first, then stir from the bottom up so milk and coffee blend.'
    },
    tags: 'sua tuoi milk latte nhe ngot sweet beginner bac xiu'
  },
  {
    id: 'muoi-hue',
    cat: 2,
    img: 'assets/images/menu/mon-4.jpg',
    name: { vi: 'Cà phê Muối Huế', en: 'Hue Salted Cream Coffee' },
    prices: { M: 45000, L: 52000 },
    badges: ['signature', 'best'],
    profile: { bitter: 3, acid: 1, sweet: 4, body: 4 },
    sweetType: 'creamy',
    bean: { vi: '100% Fine Robusta Natural Gia Lai, rang đậm vừa: lớp kem muối kiểu Huế làm dịu vị đắng, tôn vị ngọt béo.', en: '100% Natural-processed Fine Robusta from Gia Lai, medium-dark roast: Hue-style salted cream softens the bitterness and lifts the creamy sweetness.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Ra đời từ một quán nhỏ ở Huế: lớp kem sữa đánh với chút muối biển phủ trên nền Fine Robusta Natural Gia Lai — vị mặn khẽ làm nổi bật vị ngọt và giảm đắng.',
      en: 'Born in a tiny café in Hue: whipped milk cream with a pinch of sea salt over Natural Gia Lai Fine Robusta — the hint of salt lifts the sweetness and softens bitterness.'
    },
    howTo: {
      vi: 'Không khuấy ngay. Nhấp ngụm đầu qua lớp kem muối, sau đó khuấy nhẹ để cảm nhận vị mặn – ngọt – đắng cân bằng.',
      en: 'Don’t stir right away. Sip through the salted cream first, then stir gently for a balanced salty–sweet–bitter cup.'
    },
    tags: 'muoi salt kem cream man hue salted'
  },
  {
    id: 'trung-ha-noi',
    cat: 2,
    img: 'assets/images/menu/mon-5.jpg',
    name: { vi: 'Cà phê Trứng Hà Nội', en: 'Hanoi Egg Coffee' },
    prices: { STD: 49000 },
    hotOnly: true,
    badges: ['heritage'],
    profile: { bitter: 2, acid: 1, sweet: 5, body: 3 },
    sweetType: 'creamy',
    bean: { vi: 'Fine Robusta Đắk Lắk, rang đậm vừa: lớp trứng đánh bông béo ngậy chuẩn Hà Nội xưa, giữ ấm trong bát nước nóng.', en: 'Dak Lak Fine Robusta, medium-dark roast: rich whipped egg cream in classic old-Hanoi style, kept warm in a bowl of hot water.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Di sản từ năm 1946 ở phố cổ Hà Nội: lòng đỏ trứng gà đánh bông cùng sữa đặc, phủ trên cốt Fine Robusta Đắk Lắk rang Đậm vừa. Phục vụ trong bát nước nóng để giữ ấm.',
      en: 'A 1946 heritage from Hanoi’s Old Quarter: egg yolk whipped with condensed milk, floated over medium-dark Dak Lak Fine Robusta. Served in a bowl of hot water to keep it warm.'
    },
    howTo: {
      vi: 'Dùng thìa nhỏ múc lớp kem trứng ăn trước, sau đó khuấy phần còn lại để uống. Thưởng thức khi còn ấm.',
      en: 'Spoon up the egg cream first, then stir the rest and drink while it is still warm.'
    },
    tags: 'trung egg kem cream nong hot ha noi hanoi'
  },
  {
    id: 'cot-dua',
    cat: 2,
    img: 'assets/images/menu/mon-6.jpg',
    name: { vi: 'Cà phê Cốt Dừa Bến Tre', en: 'Ben Tre Coconut Coffee' },
    prices: { M: 49000, L: 55000 },
    badges: ['cool'],
    profile: { bitter: 2, acid: 1, sweet: 4, body: 3 },
    sweetType: 'creamy',
    bean: { vi: 'Fine Robusta Đắk Lắk, rang đậm vừa: kết hợp cốt dừa Bến Tre đá xay mịn, béo thơm và sảng khoái.', en: 'Dak Lak Fine Robusta, medium-dark roast: blended with Ben Tre coconut cream and finely crushed ice — creamy, fragrant and refreshing.' },
    beanLink: 'detail.html#bean-robusta',
    story: {
      vi: 'Cốt dừa Bến Tre xay cùng đá thành lớp tuyết mịn, rưới cà phê phin Fine Robusta rang Đậm vừa — vị béo thơm nhiệt đới, giải nhiệt ngày nắng.',
      en: 'Ben Tre coconut cream blended with ice into a silky slush, topped with medium-dark Fine Robusta phin coffee — tropical, creamy and refreshing on hot days.'
    },
    howTo: {
      vi: 'Rưới từ từ cà phê lên lớp cốt dừa, dùng thìa xúc và khuấy nhẹ để có vị béo – đắng hài hòa.',
      en: 'Pour the coffee slowly over the coconut slush, spoon and stir lightly for a creamy–bitter balance.'
    },
    tags: 'dua coconut da xay frappe beo ben tre'
  },
  {
    id: 'americano',
    cat: 3,
    img: 'assets/images/menu/mon-7.jpg',
    name: { vi: 'Americano Cầu Đất', en: 'Cau Dat Americano' },
    prices: { M: 42000, L: 48000 },
    badges: ['light'],
    profile: { bitter: 2, acid: 4, sweet: 3, body: 2 },
    sweetType: 'after',
    bean: { vi: '100% Arabica Bourbon Cầu Đất, rang sáng vừa: chua thanh dịu nhẹ (cam, mơ), hậu ngọt mật ong.', en: '100% Cau Dat Bourbon Arabica, light-medium roast: gentle bright acidity (orange, apricot) and a honey-sweet finish.' },
    beanLink: 'detail.html#bean-arabica',
    story: {
      vi: '100% Arabica Bourbon trồng ở độ cao 1.600m Cầu Đất, Đà Lạt. Rang Sáng vừa để giữ nốt chua thanh của cam, mơ và hậu ngọt mật ong.',
      en: '100% Bourbon Arabica grown at 1,600m in Cau Dat, Da Lat. Light-medium roasted to keep bright notes of orange, apricot and a honey finish.'
    },
    howTo: {
      vi: 'Uống nóng hoặc với đá, không thêm đường để cảm nhận nốt chua trái cây; ngon nhất khi nhấp chậm.',
      en: 'Enjoy hot or iced without sugar to taste the fruity acidity; best sipped slowly.'
    },
    tags: 'arabica espresso chua fruity nhe light americano da lat'
  },
  {
    id: 'cold-brew',
    cat: 3,
    img: 'assets/images/menu/mon-8.jpg',
    name: { vi: 'Cold Brew Mơ Rừng', en: 'Wild Apricot Cold Brew' },
    prices: { M: 52000, L: 59000 },
    badges: ['new'],
    profile: { bitter: 1, acid: 4, sweet: 4, body: 2 },
    sweetType: 'after',
    bean: { vi: 'Cold Brew Arabica Sơn La 18h &amp; mơ rừng: mượt mà, ít đắng, chua sáng và ngọt hậu trái cây.', en: '18-hour Son La Arabica cold brew with wild apricot: smooth, low bitterness, bright acidity and a fruity sweet finish.' },
    beanLink: 'detail.html#bean-arabica',
    story: {
      vi: 'Arabica Sơn La ủ lạnh 18 giờ, kết hợp mơ rừng Tây Bắc ngâm — vị chua sáng, mượt mà, ít đắng, hậu ngọt trái cây.',
      en: 'Son La Arabica cold-steeped for 18 hours with preserved Northwest wild apricot — bright, silky, low in bitterness with a fruity sweet finish.'
    },
    howTo: {
      vi: 'Lắc nhẹ trước khi uống, thưởng thức lạnh. Có thể ăn kèm lát mơ để tăng hương.',
      en: 'Shake gently before drinking and serve chilled. Nibble the apricot slice to lift the aroma.'
    },
    tags: 'cold brew u lanh mo apricot trai cay fruit son la'
  },
  {
    id: 'latte',
    cat: 3,
    img: 'assets/images/menu/mon-9.jpg',
    name: { vi: 'Latte Hạt Việt', en: 'Vietnamese Bean Latte' },
    prices: { M: 48000, L: 55000 },
    badges: ['balance'],
    profile: { bitter: 2, acid: 2, sweet: 4, body: 3 },
    sweetType: 'creamy',
    bean: { vi: 'Espresso Arabica Cầu Đất &amp; Fine Robusta (rang vừa) quyện sữa tươi đánh mịn — cân bằng, dễ uống.', en: 'Cau Dat Arabica &amp; Fine Robusta espresso (medium roast) with silky steamed milk — balanced and easy to drink.' },
    beanLink: 'detail.html#bean-arabica',
    story: {
      vi: '70% Arabica Cầu Đất + 30% Fine Robusta, rang Vừa, chiết xuất espresso và kết hợp sữa tươi đánh mịn — cân bằng giữa hương thơm và độ đậm.',
      en: '70% Cau Dat Arabica + 30% Fine Robusta, medium roasted, pulled as espresso with velvety steamed milk — a balance of aroma and strength.'
    },
    howTo: {
      vi: 'Thưởng thức lớp foam trước rồi uống từ từ. Phù hợp khi làm việc tập trung buổi chiều.',
      en: 'Taste the foam first, then sip slowly. Perfect for focused afternoon work.'
    },
    tags: 'latte sua tuoi milk espresso foam can bang balanced'
  },
  /* ----- Nhóm 4: Hạt cà phê (kind: 'bean' — chọn khối lượng & độ xay thay cho đường/đá) ----- */
  {
    id: 'hat-robusta',
    cat: 4,
    kind: 'bean',
    img: 'assets/images/beans/robusta.jpg',
    name: { vi: 'Hạt Fine Robusta Đắk Lắk', en: 'Dak Lak Fine Robusta Beans' },
    prices: { '250g': 120000, '500g': 220000 },
    badges: ['signature'],
    profile: { bitter: 4, acid: 1, sweet: 3, body: 5 },
    sweetType: 'after',
    bean: { vi: 'Fine Robusta chế biến Honey · Rang Đậm vừa', en: 'Honey-processed Fine Robusta · Medium-Dark roast' },
    story: {
      vi: 'Chính loại hạt làm nên ly Đen Phin của quán: Fine Robusta Krông Năng, đậm, chắc và hậu ngọt như mật mía.',
      en: 'The very beans behind our Black Phin: Krong Nang Fine Robusta — bold, dense and finishing like molasses.'
    },
    howTo: {
      vi: 'Pha phin 20g cà phê với 90ml nước 92–96°C, ủ 30 giây rồi châm đầy. Hợp uống đen đá hoặc sữa đá.',
      en: 'Brew 20g in a phin with 90ml of water at 92–96°C; bloom for 30 seconds, then top up. Great black or with condensed milk over ice.'
    },
    tags: 'hat robusta dak lak beans ca phe hat rang dam phin'
  },
  {
    id: 'hat-arabica',
    cat: 4,
    kind: 'bean',
    img: 'assets/images/beans/arabica.jpg',
    name: { vi: 'Hạt Arabica Cầu Đất', en: 'Cau Dat Arabica Beans' },
    prices: { '250g': 165000, '500g': 310000 },
    badges: ['light'],
    profile: { bitter: 2, acid: 4, sweet: 3, body: 2 },
    sweetType: 'after',
    bean: { vi: 'Arabica Bourbon Cầu Đất · Rang Sáng vừa', en: 'Cau Dat Bourbon Arabica · Light-Medium roast' },
    story: {
      vi: 'Arabica Bourbon từ cao nguyên sương mù Cầu Đất, thơm nốt cam, mơ và hậu ngọt mật ong, vị chua thanh dễ chịu.',
      en: 'Bourbon Arabica from the misty Cau Dat plateau, with notes of orange, apricot and a honey finish.'
    },
    howTo: {
      vi: 'Hợp pha pour-over, pha máy hoặc cold brew. Dùng nước 90–92°C để giữ trọn hương trái cây.',
      en: 'Ideal for pour-over, espresso or cold brew. Use water at 90–92°C to keep the fruity aromas.'
    },
    tags: 'hat arabica cau dat da lat beans ca phe hat chua thanh pour over'
  },
  {
    id: 'hat-culi',
    cat: 4,
    kind: 'bean',
    img: 'assets/images/beans/culi.jpg',
    name: { vi: 'Hạt Culi Liberica', en: 'Culi Liberica Peaberry Beans' },
    prices: { '250g': 135000, '500g': 250000 },
    badges: ['heritage'],
    profile: { bitter: 5, acid: 1, sweet: 2, body: 5 },
    sweetType: 'after',
    bean: { vi: 'Hạt Culi (một nhân tròn) · Rang Đậm', en: 'Peaberry (single round bean) · Dark roast' },
    story: {
      vi: 'Hạt Culi tròn đều, chỉ chiếm vài phần trăm mỗi mùa thu hoạch. Vị đắng sâu, đậm đặc, rất hợp gu cà phê truyền thống.',
      en: 'Round peaberries make up only a few percent of each harvest. Deeply bitter and intense — perfect for traditional tastes.'
    },
    howTo: {
      vi: 'Pha phin hoặc pha máy đều ngon. Thêm chút sữa đặc để cân bằng vị đắng mạnh.',
      en: 'Excellent in a phin or espresso machine. Add a little condensed milk to balance its strong bitterness.'
    },
    tags: 'hat culi peaberry robusta beans ca phe hat dang dam'
  },
  {
    id: 'hat-phoi-tron',
    cat: 4,
    kind: 'bean',
    img: 'assets/images/beans/phoi-tron.jpg',
    name: { vi: 'Hạt Phối Trộn Sài Gòn', en: 'Saigon House Blend Beans' },
    prices: { '250g': 125000, '500g': 235000 },
    badges: ['best'],
    profile: { bitter: 4, acid: 2, sweet: 3, body: 4 },
    sweetType: 'after',
    bean: { vi: '80% Fine Robusta + 20% Arabica · Rang Đậm', en: '80% Fine Robusta + 20% Arabica · Dark roast' },
    story: {
      vi: 'Công thức phối trộn dùng cho ly Sữa Đá của quán: đậm từ Robusta, thơm từ Arabica, hòa quyện trọn vẹn cùng sữa đặc.',
      en: 'The blend behind our Iced Milk Coffee: strength from Robusta, aroma from Arabica, made to marry with condensed milk.'
    },
    howTo: {
      vi: 'Pha phin 25g cà phê, khuấy cùng 20ml sữa đặc rồi rót qua ly đá để có ly sữa đá chuẩn vị Sài Gòn.',
      en: 'Brew 25g in a phin, stir with 20ml of condensed milk and pour over ice for a true Saigon iced milk coffee.'
    },
    tags: 'hat phoi tron blend sai gon beans ca phe hat sua da'
  }
];

const MOODS = {
  awake: {
    picks: ['den-phin', 'sua-da'],
    quote: {
      vi: '“Một ngày dài phía trước? Hãy để Fine Robusta đậm đặc đánh thức mọi giác quan.”',
      en: '“A long day ahead? Let bold Fine Robusta wake up every sense.”'
    }
  },
  relax: {
    picks: ['americano', 'cold-brew'],
    quote: {
      vi: '“Chậm lại một nhịp — Arabica thanh nhẹ và cold brew mát lành cho tâm trí thảnh thơi.”',
      en: '“Slow down a beat — light Arabica and cool cold brew for an easy mind.”'
    }
  },
  sweet: {
    picks: ['trung-ha-noi', 'bac-xiu'],
    quote: {
      vi: '“Ngày hơi mệt? Một chút ngọt ngào béo mịn sẽ xoa dịu mọi thứ.”',
      en: '“A tiring day? A little creamy sweetness makes everything softer.”'
    }
  },
  explore: {
    picks: ['muoi-hue', 'cot-dua'],
    quote: {
      vi: '“Sẵn sàng phiêu lưu vị giác? Mặn – ngọt – béo kiểu Việt đang chờ bạn.”',
      en: '“Ready for a flavour adventure? Vietnamese salty–sweet–creamy awaits.”'
    }
  },
  focus: {
    picks: ['latte', 'muoi-hue'],
    quote: {
      vi: '“Tập trung mà không bồn chồn — vị cân bằng, đủ tỉnh, đủ dịu.”',
      en: '“Focus without the jitters — balanced, alert and smooth.”'
    }
  }
};

const findProduct = (id) => PRODUCTS.find((product) => product.id === id);

/* ===== 02. TỪ ĐIỂN SONG NGỮ ===== */
/* 02a. Chuỗi giao diện do JavaScript sinh ra */
const UI = {
  vi: {
    details: 'Chi tiết',
    quickAdd: 'Thêm nhanh',
    addToCart: 'Thêm vào giỏ hàng',
    nextGroup: 'Xem tiếp',
    swipeHint: 'Vuốt ngang để xem thêm',
    buyNow: 'Mua ngay',
    added: 'Đã thêm vào giỏ',
    size: 'Kích cỡ',
    sizeStd: 'Tiêu chuẩn',
    sugar: 'Đường',
    ice: 'Đá',
    qty: 'Số lượng',
    note: 'Ghi chú riêng cho ly',
    notePh: 'Vd: ít ngọt hơn, thêm sữa riêng…',
    howToBean: 'Cách pha gợi ý',
    customizeBean: 'Chọn quy cách',
    weight: 'Khối lượng',
    grind: 'Độ xay',
    grind_whole: 'Nguyên hạt',
    grind_phin: 'Xay pha phin',
    grind_espresso: 'Xay pha máy',
    shareBean: 'Chia sẻ liên kết sản phẩm',
    notePhBean: 'Vd: đóng gói làm quà…',
    flavor: 'Hồ sơ hương vị',
    howTo: 'Cách thưởng thức',
    customize: 'Tùy chỉnh ly của bạn',
    share: 'Chia sẻ liên kết món',
    linkCopied: 'Đã sao chép liên kết món!',
    linkFailed: 'Không thể sao chép, hãy copy thủ công: ',
    bitter: 'Đắng',
    acid: 'Chua',
    sweetAfter: 'Ngọt hậu',
    sweetCreamy: 'Ngọt béo',
    body: 'Độ đậm',
    hotOnly: 'Món chỉ phục vụ Nóng/Ấm',
    hot: 'Nóng',
    total: 'Tổng cộng',
    lineTotal: 'Thành tiền',
    cartEmpty: 'Giỏ hàng đang trống.',
    cartEmptyText: 'Chọn một ly cà phê bản địa để bắt đầu nhé!',
    cartEmptyCta: 'Xem Thực đơn',
    subtotal: 'Tạm tính',
    shipping: 'Phí giao hàng',
    free: 'Miễn phí',
    discount: 'Giảm giá',
    items: 'món',
    remove: 'Xóa món',
    decrease: 'Giảm số lượng',
    increase: 'Tăng số lượng',
    freeShipLeft: (amount) => `Mua thêm <strong>${amount}</strong> để được miễn phí giao hàng.`,
    freeShipDone: 'Tuyệt! Đơn hàng của bạn được <strong>miễn phí giao hàng</strong>.',
    removed: 'Đã xóa món khỏi giỏ',
    cartEmptyWarn: 'Giỏ hàng trống — hãy thêm món trước khi thanh toán.',
    voucherOk: (code, pct) => `Đã áp dụng mã ${code}: giảm ${pct}% tạm tính.`,
    voucherBad: 'Mã không hợp lệ. Thử mã BANSAC10 nhé!',
    voucherEmpty: 'Vui lòng nhập mã giảm giá.',
    orderCode: 'Mã đơn',
    receiver: 'Người nhận',
    phone: 'Điện thoại',
    address: 'Địa chỉ',
    payment: 'Thanh toán',
    cod: 'Khi nhận hàng (COD)',
    bank: 'Chuyển khoản',
    counter: 'Tại quầy',
    customer: 'Khách hàng',
    tableNo: 'Số bàn',
    moodFor: 'Gợi ý dành cho bạn',
    viewAll: 'Xem tất cả',
    addBoth: 'Thêm cả 2 vào giỏ',
    hotLabel: 'Nóng',
    required: 'Trường này là bắt buộc.',
    topic: 'Chủ đề',
    date: 'Ngày',
    slot: 'Khung giờ',
    newsletter: 'Bản tin',
    yes: 'Có',
    no: 'Không',
    morning: 'Sáng',
    afternoon: 'Chiều',
    evening: 'Tối',
    sent: 'Đã gửi góp ý, cảm ơn bạn!'
  },
  en: {
    details: 'Details',
    quickAdd: 'Quick add',
    addToCart: 'Add to cart',
    nextGroup: 'Next up',
    swipeHint: 'Swipe to see more',
    buyNow: 'Buy now',
    added: 'Added to cart',
    size: 'Size',
    sizeStd: 'Standard',
    sugar: 'Sugar',
    ice: 'Ice',
    qty: 'Quantity',
    note: 'Note for this cup',
    notePh: 'E.g. less sweet, milk on the side…',
    howToBean: 'Suggested brew',
    customizeBean: 'Choose your pack',
    weight: 'Weight',
    grind: 'Grind',
    grind_whole: 'Whole bean',
    grind_phin: 'Ground for phin',
    grind_espresso: 'Ground for espresso',
    shareBean: 'Share this product',
    notePhBean: 'E.g. gift wrapping…',
    flavor: 'Flavour profile',
    howTo: 'How to enjoy',
    customize: 'Customise your cup',
    share: 'Share this drink',
    linkCopied: 'Drink link copied!',
    linkFailed: 'Could not copy, please copy manually: ',
    bitter: 'Bitterness',
    acid: 'Acidity',
    sweetAfter: 'Sweet finish',
    sweetCreamy: 'Creamy sweetness',
    body: 'Strength',
    hotOnly: 'Served hot/warm only',
    hot: 'Hot',
    total: 'Total',
    lineTotal: 'Line total',
    cartEmpty: 'Your cart is empty.',
    cartEmptyText: 'Pick a Vietnamese coffee to get started!',
    cartEmptyCta: 'Browse the Menu',
    subtotal: 'Subtotal',
    shipping: 'Delivery fee',
    free: 'Free',
    discount: 'Discount',
    items: 'items',
    remove: 'Remove item',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
    freeShipLeft: (amount) => `Add <strong>${amount}</strong> more for free delivery.`,
    freeShipDone: 'Great! Your order qualifies for <strong>free delivery</strong>.',
    removed: 'Item removed from cart',
    cartEmptyWarn: 'Your cart is empty — add a drink before checking out.',
    voucherOk: (code, pct) => `Code ${code} applied: ${pct}% off subtotal.`,
    voucherBad: 'Invalid code. Try BANSAC10!',
    voucherEmpty: 'Please enter a voucher code.',
    orderCode: 'Order ID',
    receiver: 'Recipient',
    phone: 'Phone',
    address: 'Address',
    payment: 'Payment',
    cod: 'Cash on delivery',
    bank: 'Bank transfer',
    counter: 'At the counter',
    customer: 'Customer',
    tableNo: 'Table',
    moodFor: 'Picked for you',
    viewAll: 'View all',
    addBoth: 'Add both to cart',
    hotLabel: 'Hot',
    required: 'This field is required.',
    topic: 'Topic',
    date: 'Date',
    slot: 'Time slot',
    newsletter: 'Newsletter',
    yes: 'Yes',
    no: 'No',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    sent: 'Feedback sent, thank you!'
  }
};

/* 02b. Bản dịch tiếng Anh cho phần tử có data-i18n (tiếng Việt lấy trực tiếp từ HTML) */
const EN = {
  /* Tiêu đề trang */
  'title.index': 'BAN SAC VIET Coffee — From Red Highland Soil to the Phin Drip in the City',
  'title.about': 'About the Team & Project | BAN SAC VIET Coffee',
  'title.detail': 'Discover: Bean Journey & Phin Guide | BAN SAC VIET Coffee',
  'title.menu': 'Menu & Ordering | BAN SAC VIET Coffee',
  'title.contact': 'Contact & Feedback | BAN SAC VIET Coffee',

  /* Dùng chung */
  'common.skip': 'Skip to main content',
  'common.cart': 'Cart',
  'common.top': 'Back to top',
  'common.orderNow': 'Order this drink',
  'nav.home': 'Home',
  'nav.about': 'About Us',
  'nav.detail': 'Discover',
  'nav.menu': 'Menu',
  'nav.contact': 'Contact',
  'footer.aboutTitle': 'About',
  'footer.about': 'The journey of native Vietnamese coffee — from the red-soil highlands and the morning mist of Cau Dat to the slow phin rhythm of the city. Final project for Basic Web Design — Group 5.',
  'footer.visit': 'Visit us',
  'footer.hours': 'Open 07:00 – 22:00, every day of the week',
  'footer.address': '97 Man Thien, Tang Nhon Phu Ward, District 9, Thu Duc City, Ho Chi Minh City',
  'footer.copy': '© 2026 BAN SAC VIET Coffee — Basic Web Design project, Group 5 (D24CQPTTK01-N).',
  'mood.awake': 'Need to wake up',
  'mood.relax': 'Calm &amp; relaxed',
  'mood.sweet': 'Craving something sweet',
  'mood.explore': 'Feeling adventurous',
  'mood.focus': 'Balanced work mode',
  'label.bitter': 'Bitterness',
  'label.acid': 'Acidity',
  'label.bodyFull': 'Body',
  'product.den-phin': 'Black Coffee',
  'product.sua-da': 'Iced Milk Coffee',
  'product.bac-xiu': 'Bac Xiu',
  'product.muoi-hue': 'Hue Salted Cream Coffee',
  'product.trung-ha-noi': 'Hanoi Egg Coffee',
  'product.cot-dua': 'Ben Tre Coconut Coffee',
  'product.americano': 'Cau Dat Americano',
  'product.cold-brew': 'Wild Apricot Cold Brew',
  'product.latte': 'Vietnamese Bean Latte',

  /* Trang chủ */
  'home.hero.eyebrow': 'Vietnamese Coffee Heritage • Văn hóa cà phê bản địa',
  'home.hero.title': 'From Red Highland Soil to the <em>Phin Drip in the City</em>',
  'home.hero.sub': 'Telling the full journey of the Vietnamese coffee bean — from the red-soil highlands and the traditional phin to a clear, easy online ordering experience.',
  'home.hero.cta1': 'Explore the Menu',
  'home.hero.cta2': 'The coffee bean story',
  'home.hero.stat1': 'Café visits',
  'home.hero.stat2': 'Phin cups served',
  'home.hero.stat3': 'Roasted bean bags sold',
  'home.hero.stat4': 'Rating from regulars',
  'home.hero.stat5': 'Pure, unflavoured beans',
  'home.brand.eyebrow': 'About our brand',
  'home.brand.title': 'Vietnamese Coffee — Vietnamese Identity',
  'home.brand.tag1': 'Dak Lak • Gia Lai • Cau Dat',
  'home.brand.tag2': 'Bilingual VI / EN',
  'home.brand.b1.title': 'Staying true to native beans',
  'home.brand.b1.text': 'Vietnamese beans offer far more layers than the common harsh dark roast. We pick 100% ripe cherries from Dak Lak, Gia Lai and Cau Dat and hand-roast them to a medium level so the finish lingers clearly and naturally.',
  'home.brand.b1.link': 'Learn about our coffee process',
  'home.brand.b2.title': 'Barrier-free discovery &amp; ordering',
  'home.brand.b2.text': 'Whether you drink coffee every morning or are trying a Vietnamese phin for the first time, you can see where the beans come from, learn the basics of brewing and order right on the site — no account needed.',
  'home.brand.b2.link': 'See the Brewing &amp; Tasting Guide',
  'home.featured.title': 'Three flavours that define our identity',
  'home.featured.all': 'See all drinks on the Menu',
  'home.team.eyebrow': 'The team',
  'home.team.title': '5 students, one love for Vietnamese coffee',
  'home.team.text': 'BAN SAC VIET Coffee is the final project of Group 5 for Basic Web Design — from user research, information architecture and bilingual content to UI and interactive code, everything is handcrafted.',
  'home.team.cta': 'Meet the 5 members &amp; project overview',

  /* Về nhóm */
  'about.hero.eyebrow': 'Group 5 • Basic Web Design',
  'about.hero.title': 'About the Team &amp; the Ban Sac Viet Coffee Project',
  'about.hero.text': 'The Ban Sac Viet Coffee project draws on Vietnamese coffee to build a polished website.',
  'about.overview.eyebrow': 'Project overview',
  'about.overview.title': 'From a real problem to a design solution',
  'about.problem.title': 'The problem',
  'about.problem.p1': '<strong>Lack of storytelling depth:</strong> few digital spaces tell the story of Vietnamese coffee identity in depth.',
  'about.problem.p2': '<strong>Knowledge barrier:</strong> young customers avoid academic content about varieties, roast levels and processing.',
  'about.problem.p3': '<strong>Terminology barrier:</strong> international visitors struggle with local terms like <em>phin</em>, <em>bac xiu</em> or <em>Fine Robusta</em>.',
  'about.problem.p4': '<strong>Experience gap:</strong> between boring static websites and bulky e-commerce systems.',
  'about.solution.title': 'Our solution',
  'about.solution.s1': '<strong>Contemporary Vietnamese visual identity:</strong> a roasted-bean brown, caramel and basalt-red palette with Playfair Display &amp; Be Vietnam Pro.',
  'about.solution.s2': '<strong>Shallow, easy-to-navigate information architecture:</strong> a 3-level sitemap (3-click rule) and cross-links between bean origins, brewing guides and the menu keep users from getting lost on mobile.',
  'about.solution.s3': '<strong>Lightweight static site, no backend:</strong> menu data, filters and the cart (<code>localStorage</code>) run directly in the browser — fast to load and easy to deploy.',
  'about.solution.s4': '<strong>Barrier-free ordering:</strong> mood-based picks, cup customisation and account-free checkout.',
  'about.team.eyebrow': 'The team',
  'about.team.title': 'Five pieces behind<br> the Ban Sac Viet Coffee project',
  'about.team.leader': 'Team Lead',
  'about.team.fav': 'Favourite drink:',
  'team.loc.role': 'Project Lead &amp; Frontend Developer',
  'team.loc.quote': '“A good interface is not just beautiful — it must tell a cultural story from the very first touch.”',
  'team.loc.task': 'Coordinates the schedule, sets the concept &amp; Design System, leads the technical side and uses programming and AI tools to bring the website to life.',
  'team.minh.role': 'UI/UX Designer',
  'team.minh.quote': '“A clear wireframe lets an interface look good and stay easy to use from the very first glance.”',
  'team.minh.task': 'Draws the wireframes and designs the website interface in Figma.',
  'team.man.role': 'Information Architecture &amp; Content',
  'team.man.quote': '“Every coffee bean has its own language — content helps everyone understand it.”',
  'team.man.task': 'Builds the information architecture (sitemap, page structure) and writes the website content together with Dinh Nguyen.',
  'team.nguyen.role': 'Information Architecture &amp; Content',
  'team.nguyen.quote': '“Putting information in the right place lets readers find what they need without guessing.”',
  'team.nguyen.task': 'Builds the information architecture (sitemap, page structure) and writes the website content together with Ngo Man.',
  'team.duc.role': 'Content Lead &amp; Report',
  'team.duc.quote': '“A polished report is how all of the team’s effort gets seen clearly.”',
  'team.duc.task': 'Owns the overall content and polishes the final report; reviews Dinh Nguyen and Ngo Man’s content and works with Phu Loc to deploy the website.',
  'about.stack.eyebrow': 'Tech stack',
  'about.stack.title': 'Minimal tech, full control of the source code',
  'about.stack.text': 'No heavy frameworks — everything is built with plain HTML, CSS and JS to stay lightweight and easy to manage. The team shaped the ideas and information architecture by hand; AI assisted with the technical work, while the team still understands and owns all of the source code.',
  'about.stack.web': 'Web foundations',
  'about.stack.ai': 'AI technical assistants',
  'about.cta.detail': 'Discover the coffee bean story',
  'about.cta.menu': 'See the Menu &amp; Order',

  /* Khám phá */
  'detail.hero.eyebrow': 'Story • Varieties • Guide',
  'detail.hero.title': 'Discover Vietnamese Coffee: More Than a Familiar Drink',
  'detail.hero.text': 'Every cup of coffee has its own story. Follow the journey behind the bold flavour of Vietnamese coffee beans.',
  'detail.tab1': 'The 4 stages',
  'detail.tab2': 'Varieties and Roasts',
  'detail.tab3': 'Brewing guide',
  'detail.journey.eyebrow': '01',
  'detail.journey.title': 'The 4 stages behind Vietnamese coffee beans',
  'detail.journey.text': 'Never rushed and never chasing volume, Ban Sac Viet goes through 4 hand-crafted stages to keep the truest flavour of the bean.',
  'detail.tabRegions': 'Growing regions',
  'detail.p1.title': 'Planting &amp; tending',
  'detail.p1.text': 'It all starts with choosing healthy plant varieties, then planting and tending them steadily for years. Every coffee tree is watched closely from flowering to fruiting, with chemicals kept to a minimum so it grows naturally and yields the finest harvests.',
  'detail.p2.title': 'Selective hand harvesting',
  'detail.p2.text': 'Instead of stripping whole branches of mixed green and red cherries, farmers hand-pick cherry by cherry. Only evenly ripe, plump red cherries are kept, as this is when the bean is naturally sweetest — giving the cup a bold taste and a pleasant sweet finish.',
  'detail.p3.title': 'Processing &amp; pure roasting',
  'detail.p3.text': 'After harvest, the beans are sun-dried naturally to keep their inherent sweetness and aroma. They are then roasted pure at a moderate temperature — no butter, no flavourings — so they release a gentle fragrance and keep their original coffee taste.',
  'detail.p4.title': 'Traditional brewing &amp; creative twists',
  'detail.p4.text': 'From the familiar aluminium phin, each drop falls slowly to keep the full, rich intensity. On that foundation, Vietnamese people skilfully add condensed milk, sea salt, egg or coconut cream, creating cups that feel both novel and familiar.',
  'detail.p.step': 'Stage',
  'detail.process.more': 'Learn more',
  'detail.process.less': 'Show less',
  'detail.regions.eyebrow': '02',
  'detail.regions.title': 'Growing regions',
  'detail.regions.text': 'Three lands and three climates give each Ban Sac Viet bean its own character.',
  'detail.region1.name': 'Dak Lak',
  'detail.region1.bean': 'Fine Robusta, Culi',
  'detail.region1.text': 'Known as Vietnam’s coffee capital. Red basalt soil and a distinct dry season give the local Robusta dense beans, a bold taste and a pleasant sweet finish.',
  'detail.region2.name': 'Gia Lai',
  'detail.region2.bean': 'Fine Robusta',
  'detail.region2.text': 'A windy highland plateau with sunny days and cool nights. This weather lets the cherries ripen slowly, keeping natural sweetness in every bean.',
  'detail.region3.name': 'Cau Dat, Lam Dong',
  'detail.region3.bean': 'Arabica',
  'detail.region3.text': 'A cool climate and year-round mist make Arabica grow more slowly, creating a gentle bright acidity and signature fruity aromas.',
  'detail.beans.eyebrow': '03',
  'detail.beans.title': 'Varieties and Roast Levels',
  'detail.beans.text': 'Three key varieties, three distinct personalities. The bars help you quickly picture the bitterness, acidity and body of each.',
  'detail.bean1.origin': 'Dak Lak, Gia Lai — red basalt soil',
  'detail.bean2.origin': 'Lam Dong — 1,600m plateau',
  'detail.bean3.origin': 'Buon Ma Thuot — round peaberry beans',
  'detail.roast1.title': 'Light Roast',
  'detail.roast1.text': 'Keeps fruity acidity and floral aromas. Great for Cau Dat Arabica, Americano or Cold Brew.',
  'detail.roast2.title': 'Medium Roast',
  'detail.roast2.text': 'Balances bright acidity and caramel sweetness. Ideal for Latte, Bac Xiu and newcomers.',
  'detail.roast3.title': 'Medium-Dark Roast',
  'detail.roast3.text': 'Full body, cocoa and dark chocolate notes, smooth bitterness. The soul of traditional phin and iced milk coffee.',
  'detail.brew.eyebrow': '04',
  'detail.brew.title': 'Brewing Guide and the Art of Tasting',
  'detail.brew.text': 'Watch the video, put on some background music and brew a perfect aluminium-phin cup in just 4 steps.',
  'detail.media.noVideo': 'Your browser does not support HTML5 video.',
  'detail.media.videoCaption': 'Phin brewing tutorial video',
  'detail.media.title': 'The phin ritual, step by step',
  'detail.media.text': 'Watch the drip rhythm, crema colour and blooming — small details that make a great phin.',
  'detail.media.audioTitle': 'Relaxing piano music',
  'detail.media.audioText': 'Play it while reading the guide',
  'detail.media.noAudio': 'Your browser does not support HTML5 audio.',
  'detail.step1.title': 'Rinse the phin &amp; bloom',
  'detail.step1.text': 'Rinse the phin and glass with boiling water. Add 20g of ground coffee, pour in about 20ml of hot water and wait 45 seconds for the grounds to bloom evenly.',
  'detail.step2.title': 'Pour and let it drip',
  'detail.step2.text': 'Pour the remaining hot water into the phin and cover. Let the coffee drip slowly, about one drop per second, for a rich concentrate that is never harsh.',
  'detail.step3.title': 'Stir with condensed milk',
  'detail.step3.text': 'For milk coffee, add about 20–25ml of condensed milk to the hot concentrate and stir until well blended.',
  'detail.step4.title': 'Add ice and enjoy',
  'detail.step4.text': 'Pour the coffee into a glass filled with large ice cubes so it stays cold longer without tasting watered down.',
  'detail.cta': 'Choose your cup on the Menu',

  /* Thực đơn */
  'menu.hero.eyebrow': 'Local drinks • 4 bean packs • No account needed',
  'menu.hero.title': 'The Ban Sac Viet Menu',
  'menu.hero.text': 'Choose by mood, search by flavour or browse each group. Tap any item to customise it to your taste.',
  'menu.mood.title': 'What do you need today?',
  'menu.search.label': 'Search drinks',
  'menu.search.placeholder': 'Search by name, ingredient, flavour…',
  'menu.sort.label': 'Sort',
  'menu.sort.default': 'Default',
  'menu.sort.priceAsc': 'Price: low to high',
  'menu.sort.priceDesc': 'Price: high to low',
  'menu.sort.bodyDesc': 'Strength: high to low',
  'menu.group1.short': 'Traditional',
  'menu.group2.short': 'Local Creations',
  'menu.group3.short': 'Espresso &amp; Cold Brew',
  'menu.group1.title': 'Traditional Vietnamese Coffee',
  'menu.group2.title': 'Local Signature Creations',
  'menu.group3.title': 'Vietnamese Espresso &amp; Cold Brew',
  'menu.group4.short': 'Coffee beans',
  'menu.group4.title': 'Coffee Beans',
  'menu.empty': 'No matching drinks. Try keywords like “milk”, “salt” or “Arabica”.',

  /* Liên hệ */
  'contact.hero.eyebrow': 'We are listening',
  'contact.hero.title': 'Share Your Feedback',
  'contact.hero.text': 'Did today’s coffee, the café or this website live up to your expectations? Leave us a few lines — the Ban Sac Viet team reads every message carefully.',
  'contact.form.title': 'Send us your feedback',
  'contact.form.intro': 'Every message is read carefully by the Ban Sac Viet team and used to improve our drinks, our café space and this website.',
  'contact.form.note': 'No personal details needed — feedback is completely anonymous.',
  'contact.f.message': 'Message',
  'contact.f.messagePh': 'What would you like to tell us about the drinks, the café or the website…',
  'contact.f.submit': 'Send feedback',
  'contact.err.message': 'Your message needs at least 10 characters.',
  'contact.success.title': 'Thank you for your feedback!',
  'contact.success.text': 'Ban Sac Viet has received your message.',
  'contact.success.again': 'Send more feedback',
  'contact.info.title': 'Café information',
  'contact.info.address': 'Address',
  'contact.info.hours': 'Opening hours',
  'contact.info.hoursValue': '07:00 – 22:00 daily',

  /* Thành phần chèn bằng JS: giỏ hàng & thanh toán */
  'cart.title': 'Your cart',
  'cart.close': 'Close cart',
  'cart.orderNote': 'Order note',
  'cart.orderNotePh': 'E.g. deliver before 9am, call on arrival…',
  'cart.checkout': 'Checkout',
  'cart.continue': 'Continue browsing',
  'modal.close': 'Close',
  'co.title': 'Confirm your order',
  'co.receiver': 'Your details',
  'co.name': 'Full name',
  'co.phone': 'Phone number',
  'co.type': 'How would you like to order?',
  'co.typeTable': 'Dine-in',
  'co.typeTableText': 'At your table in the café, no delivery fee',
  'co.typeOnline': 'Online order',
  'co.typeOnlineText': 'Delivered to your address',
  'co.table': 'Table number',
  'co.tablePh': 'E.g. 12',
  'co.errTable': 'Please enter the number shown on your table.',
  'co.counter': 'Pay at the counter',
  'co.counterText': 'Pay by cash or card at the cashier.',
  'co.address': 'Delivery address',
  'co.city': 'Province / City',
  'co.ward': 'Ward',
  'co.wardPh': 'E.g. Ben Nghe Ward',
  'co.street': 'House number, street',
  'co.streetPh': 'E.g. 97 Man Thien',
  'co.payment': 'Payment method',
  'co.cod': 'Cash on delivery',
  'co.codText': 'Pay cash when the drinks arrive.',
  'co.bank': 'Bank transfer',
  'co.bankText': 'Transfer before we start brewing.',
  'co.bankInfo': 'Vietcombank · 0123 456 789 · BAN SAC VIET COFFEE — Reference: your phone number.',
  'co.summary': 'Order summary',
  'co.voucher': 'Voucher code',
  'co.apply': 'Apply',
  'co.submit': 'Place order',
  'co.errName': 'Please enter your name.',
  'co.errPhone': 'Phone number must have 10 digits and start with 0.',
  'co.errCity': 'Please choose a province/city.',
  'co.errWard': 'Please enter the ward.',
  'co.errStreet': 'Please enter house number and street.',
  'co.successTitle': 'Order placed successfully!',
  'co.done': 'Done',
  'co.backMenu': 'Back to Menu'
};

/* ===== 03. TRẠNG THÁI ===== */
const state = {
  lang: storage.get(STORAGE_KEYS.lang, 'vi') === 'en' ? 'en' : 'vi',
  cart: Array.isArray(storage.get(STORAGE_KEYS.cart, [])) ? storage.get(STORAGE_KEYS.cart, []) : [],
  orderNote: storage.get(STORAGE_KEYS.note, ''),
  /* Hình thức đặt món: 'table' = khách tại bàn (không tính phí giao), 'online' = giao tận nơi */
  orderType: storage.get(STORAGE_KEYS.orderType, 'online') === 'table' ? 'table' : 'online',
  voucher: null,
  pd: null,              // Trạng thái modal chi tiết món đang mở
  menu: { query: '', sort: 'default', mood: null },
  lastFocus: null
};

/** Lấy chuỗi UI theo ngôn ngữ hiện tại */
const t = (key, ...args) => {
  const value = UI[state.lang][key] !== undefined ? UI[state.lang][key] : UI.vi[key];
  return typeof value === 'function' ? value(...args) : value;
};

/** Lấy giá trị song ngữ {vi, en} */
const tx = (obj) => (obj ? obj[state.lang] || obj.vi : '');

/* ===== 04. CHÈN THÀNH PHẦN DÙNG CHUNG ===== */
function injectSharedComponents() {
  if ($('#cartDrawer')) return;

  const html = `
  <div class="overlay" id="overlay"></div>

  <!-- Cart Drawer -->
  <aside class="drawer" id="cartDrawer" aria-labelledby="cartTitle" aria-hidden="true" tabindex="-1">
    <div class="drawer__head">
      <h2 id="cartTitle"><span data-i18n="cart.title">Giỏ hàng của bạn</span> <span class="drawer__count" id="cartCount"></span></h2>
      <button class="icon-btn" type="button" id="cartClose" aria-label="Đóng giỏ hàng" data-i18n-aria="cart.close">${ICON.close}</button>
    </div>
    <div class="drawer__body" id="cartBody"></div>
    <div class="drawer__foot" id="cartFoot">
      <div class="ship-hint" id="shipHint"></div>
      <div class="field drawer__note">
        <label for="orderNote" data-i18n="cart.orderNote">Ghi chú chung cho đơn hàng</label>
        <textarea class="textarea textarea--sm" id="orderNote" maxlength="200" placeholder="Vd: giao trước 9h, gọi trước khi tới…" data-i18n-placeholder="cart.orderNotePh"></textarea>
      </div>
      <div class="totals" id="cartTotals"></div>
      <button class="btn btn--primary btn--block" type="button" id="checkoutBtn"><span data-i18n="cart.checkout">Thanh toán</span>${ICON.arrow}</button>
    </div>
  </aside>

  <!-- Product Detail Modal -->
  <div class="modal" id="productModal" role="dialog" aria-modal="true" aria-labelledby="pdTitle" aria-hidden="true">
    <div class="modal__backdrop" data-close-modal></div>
    <div class="modal__dialog">
      <button class="modal__close" type="button" data-close-modal aria-label="Đóng" data-i18n-aria="modal.close">${ICON.close}</button>
      <div id="productModalBody"></div>
    </div>
  </div>

  <!-- Checkout Modal -->
  <div class="modal modal--sm" id="checkoutModal" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle" aria-hidden="true">
    <div class="modal__backdrop" data-close-modal></div>
    <div class="modal__dialog">
      <button class="modal__close" type="button" data-close-modal aria-label="Đóng" data-i18n-aria="modal.close">${ICON.close}</button>
      <div class="checkout" id="checkoutMain" data-type="online">
        <h2 id="checkoutTitle" data-i18n="co.title">Xác nhận đơn hàng</h2>
        <form class="checkout__grid" id="checkoutForm" novalidate>
          <div>
            <fieldset>
              <legend data-i18n="co.type">Hình thức đặt món</legend>
              <div class="order-type">
                <label class="order-type__opt">
                  <input type="radio" name="coType" value="table">
                  <span>${ICON.cup}<strong data-i18n="co.typeTable">Khách tại bàn</strong><small data-i18n="co.typeTableText">Dùng tại quán, không tính phí giao hàng</small></span>
                </label>
                <label class="order-type__opt">
                  <input type="radio" name="coType" value="online">
                  <span>${ICON.bike}<strong data-i18n="co.typeOnline">Khách online</strong><small data-i18n="co.typeOnlineText">Giao tận nơi theo địa chỉ của bạn</small></span>
                </label>
              </div>
            </fieldset>
            <fieldset>
              <legend data-i18n="co.receiver">Thông tin của bạn</legend>
              <div class="form-grid">
                <div class="field">
                  <label for="coName"><span data-i18n="co.name">Họ tên</span> <span class="req">*</span></label>
                  <input class="input" type="text" id="coName" autocomplete="name" required>
                  <span class="field__error" data-i18n="co.errName">Vui lòng nhập họ tên.</span>
                </div>
                <div class="field" data-for="table">
                  <label for="coTable"><span data-i18n="co.table">Số bàn</span> <span class="req">*</span></label>
                  <input class="input" type="text" id="coTable" inputmode="numeric" maxlength="4" placeholder="Vd: 12" data-i18n-placeholder="co.tablePh">
                  <span class="field__error" data-i18n="co.errTable">Vui lòng nhập số bàn ghi trên bàn của bạn.</span>
                </div>
                <div class="field" data-for="online">
                  <label for="coPhone"><span data-i18n="co.phone">Số điện thoại</span> <span class="req">*</span></label>
                  <input class="input" type="tel" id="coPhone" autocomplete="tel" placeholder="09xx xxx xxx">
                  <span class="field__error" data-i18n="co.errPhone">Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.</span>
                </div>
              </div>
            </fieldset>
            <fieldset data-for="online">
              <legend data-i18n="co.address">Địa chỉ giao hàng</legend>
              <div class="form-grid">
                <div class="field">
                  <label for="coCity"><span data-i18n="co.city">Tỉnh / Thành phố</span> <span class="req">*</span></label>
                  <select class="select" id="coCity">
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Huế">Huế</option>
                    <option value="Cần Thơ">Cần Thơ</option>
                    <option value="Đắk Lắk">Đắk Lắk</option>
                    <option value="Lâm Đồng">Lâm Đồng</option>
                  </select>
                  <span class="field__error" data-i18n="co.errCity">Vui lòng chọn Tỉnh/Thành phố.</span>
                </div>
                <div class="field">
                  <label for="coWard"><span data-i18n="co.ward">Phường / Xã</span> <span class="req">*</span></label>
                  <input class="input" type="text" id="coWard" placeholder="Vd: Phường Bến Nghé" data-i18n-placeholder="co.wardPh">
                  <span class="field__error" data-i18n="co.errWard">Vui lòng nhập Phường/Xã.</span>
                </div>
                <div class="field field--full">
                  <label for="coStreet"><span data-i18n="co.street">Số nhà, tên đường</span> <span class="req">*</span></label>
                  <input class="input" type="text" id="coStreet" autocomplete="street-address" placeholder="Vd: 97 Man Thiện" data-i18n-placeholder="co.streetPh">
                  <span class="field__error" data-i18n="co.errStreet">Vui lòng nhập số nhà và tên đường.</span>
                </div>
              </div>
            </fieldset>
            <fieldset class="mb-0">
              <legend data-i18n="co.payment">Phương thức thanh toán</legend>
              <label class="radio-card">
                <input type="radio" name="coPay" value="cod" checked>
                <span data-for="online"><strong data-i18n="co.cod">Thanh toán khi nhận hàng</strong><small data-i18n="co.codText">Trả tiền mặt khi nhận được nước.</small></span>
                <span data-for="table"><strong data-i18n="co.counter">Thanh toán tại quầy</strong><small data-i18n="co.counterText">Trả tiền mặt hoặc quẹt thẻ tại quầy thu ngân.</small></span>
              </label>
              <label class="radio-card">
                <input type="radio" name="coPay" value="bank">
                <span><strong data-i18n="co.bank">Chuyển khoản</strong><small data-i18n="co.bankText">Chuyển khoản trước khi quán pha chế.</small></span>
              </label>
              <p class="bank-info" id="bankInfo" data-i18n="co.bankInfo">Vietcombank · 0123 456 789 · BAN SAC VIET COFFEE — Nội dung: số điện thoại của bạn.</p>
            </fieldset>
          </div>
          <aside class="order-summary">
            <h3 data-i18n="co.summary">Tóm tắt đơn hàng</h3>
            <ul class="order-summary__list" id="coList"></ul>
            <label class="field__label" for="coVoucher" data-i18n="co.voucher">Mã giảm giá</label>
            <div class="voucher">
              <input class="input" type="text" id="coVoucher" placeholder="BANSAC10" autocomplete="off">
              <button class="btn btn--outline btn--sm" type="button" id="coApply" data-i18n="co.apply">Áp dụng</button>
            </div>
            <p class="voucher-msg" id="coVoucherMsg" aria-live="polite"></p>
            <div class="totals" id="coTotals"></div>
            <button class="btn btn--primary btn--block" type="submit">${ICON.check}<span data-i18n="co.submit">Xác nhận đặt hàng</span></button>
          </aside>
        </form>
      </div>
      <div class="checkout form-success" id="checkoutSuccess" role="status" tabindex="-1">
        <div class="success-icon">${ICON.check}</div>
        <h2 data-i18n="co.successTitle">Đặt hàng thành công!</h2>
        <ul class="summary-list" id="coSuccessList"></ul>
        <div class="cta-row">
          <button class="btn btn--dark" type="button" data-close-modal data-i18n="co.done">Hoàn tất</button>
          <a class="btn btn--outline" href="menu.html" data-i18n="co.backMenu">Quay lại Thực đơn</a>
        </div>
      </div>
    </div>
  </div>

  <div class="toast-stack" id="toastStack" aria-live="polite" aria-atomic="true"></div>`;

  document.body.insertAdjacentHTML('beforeend', html);
}

/** Hiển thị thông báo nhỏ (toast) */
function showToast(message) {
  const stack = $('#toastStack');
  if (!stack) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `${ICON.check}<span>${message}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2600);
}

/* ===== 05. NGÔN NGỮ VI | EN ===== */
const viCache = new WeakMap();      // Lưu nội dung tiếng Việt gốc của từng phần tử
const viPlaceholder = new WeakMap();
const viAria = new WeakMap();

function applyLanguage() {
  const isEn = state.lang === 'en';

  $$('[data-i18n]').forEach((el) => {
    if (!viCache.has(el)) viCache.set(el, el.innerHTML);
    const key = el.dataset.i18n;
    el.innerHTML = isEn && EN[key] !== undefined ? EN[key] : viCache.get(el);
  });

  $$('[data-i18n-placeholder]').forEach((el) => {
    if (!viPlaceholder.has(el)) viPlaceholder.set(el, el.getAttribute('placeholder') || '');
    const key = el.dataset.i18nPlaceholder;
    el.setAttribute('placeholder', isEn && EN[key] ? EN[key] : viPlaceholder.get(el));
  });

  $$('[data-i18n-aria]').forEach((el) => {
    if (!viAria.has(el)) viAria.set(el, el.getAttribute('aria-label') || '');
    const key = el.dataset.i18nAria;
    el.setAttribute('aria-label', isEn && EN[key] ? EN[key] : viAria.get(el));
  });

  document.documentElement.lang = state.lang;

  $$('#langToggle [data-lang]').forEach((span) => {
    span.classList.toggle('is-active', span.dataset.lang === state.lang);
  });

  /* Vẽ lại các phần do JS sinh ra theo ngôn ngữ mới */
  renderFeatured();
  renderMenu();
  renderMoodResult();
  renderCart();
  if (state.pd) renderProductModal();
  if ($('#checkoutModal.is-open')) renderCheckoutSummary();
}

function initLanguageToggle() {
  const toggle = $('#langToggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    state.lang = state.lang === 'vi' ? 'en' : 'vi';
    storage.set(STORAGE_KEYS.lang, state.lang);
    applyLanguage();
  });
}

/* ===== 06. HEADER, MOBILE NAV, SCROLL-TOP, REVEAL, ẢNH DỰ PHÒNG ===== */
function initHeader() {
  const header = $('#siteHeader');
  const navToggle = $('#navToggle');
  const nav = $('#mainNav');
  const scrollTop = $('#scrollTop');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (scrollTop) scrollTop.classList.toggle('is-visible', y > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (scrollTop) {
    scrollTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  if (navToggle && nav) {
    const setNav = (open) => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };
    navToggle.addEventListener('click', () => setNav(!nav.classList.contains('is-open')));
    $$('.nav__link', nav).forEach((link) => link.addEventListener('click', () => setNav(false)));
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024) setNav(false);
    });
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !navToggle.contains(event.target)) {
        setNav(false);
      }
    });
  }
}

function initReveal() {
  const items = $$('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => observer.observe(el));
}

/** Ảnh lỗi/thiếu -> thay bằng ảnh dự phòng (bổ sung cho thuộc tính onerror trong HTML) */
function initImageFallback() {
  document.addEventListener('error', (event) => {
    const img = event.target;
    if (img && img.tagName === 'IMG' && !img.dataset.fallback) {
      img.dataset.fallback = 'true';
      img.src = FALLBACK_IMG;
    }
  }, true);
}

/* ===== 07. THẺ SẢN PHẨM & SẢN PHẨM NỔI BẬT ===== */
function meterHtml(label, value, accent = false) {
  const dots = Array.from({ length: 5 }, (_, i) => `<i class="${i < value ? 'is-on' : ''}"></i>`).join('');
  return `
    <div class="meter${accent ? ' meter--accent' : ''}" role="img" aria-label="${label}: ${value}/5">
      <div class="meter__label"><span>${label}</span><span>${value}/5</span></div>
      <div class="meter__dots">${dots}</div>
    </div>`;
}

function metersHtml(product) {
  const p = product.profile;
  return [
    meterHtml(t('bitter'), p.bitter),
    meterHtml(t('acid'), p.acid),
    meterHtml(product.sweetType === 'after' ? t('sweetAfter') : t('sweetCreamy'), p.sweet, true),
    meterHtml(t('body'), p.body)
  ].join('');
}

function badgesHtml(product) {
  return product.badges.map((key) => {
    const badge = BADGES[key];
    return `<span class="badge${badge.tone ? ` badge--${badge.tone}` : ''}">${tx(badge)}</span>`;
  }).join('');
}

const isBean = (product) => Boolean(product && product.kind === 'bean');

function basePrice(product) {
  return product.prices.STD || product.prices.M || product.prices['250g'];
}

function priceHtml(product) {
  if (isBean(product)) {
    return `${formatPrice(product.prices['250g'])} <small>250g · 500g ${formatPrice(product.prices['500g'])}</small>`;
  }
  if (product.prices.STD) {
    return `${formatPrice(product.prices.STD)} <small>${t('sizeStd')} · ${t('hot')}</small>`;
  }
  return `${formatPrice(product.prices.M)} <small>Size M · L ${formatPrice(product.prices.L)}</small>`;
}

function productCardHtml(product, highlight = false) {
  const name = tx(product.name);
  return `
    <article class="product-card${highlight ? ' is-highlight' : ''}" data-id="${product.id}">
      <button class="product-card__media js-open-product" type="button" data-id="${product.id}" aria-label="${t('details')}: ${name}">
        <img src="${product.img}" alt="${name}" loading="lazy">
        <span class="product-card__badges">${badgesHtml(product)}</span>
      </button>
      <div class="product-card__body">
        <h3 class="product-card__title"><button class="product-card__name js-open-product" type="button" data-id="${product.id}">${name}</button></h3>
        <p class="product-card__bean">${tx(product.bean)}</p>
        <div class="product-card__meters">${metersHtml(product)}</div>
        <div class="product-card__foot">
          <p class="price mb-0">${priceHtml(product)}</p>
          <button class="btn btn--primary btn--sm product-card__add js-quick-add" type="button" data-id="${product.id}" aria-label="${t('addToCart')}: ${name}">${ICON.cart}<span>${t('addToCart')}</span></button>
        </div>
      </div>
    </article>`;
}

function renderFeatured() {
  const grid = $('#featuredGrid');
  if (!grid) return;
  const ids = (grid.dataset.products || '').split(',');
  grid.innerHTML = ids.map(findProduct).filter(Boolean).map((p) => productCardHtml(p)).join('');
}

/* ===== 08. MODAL CHI TIẾT MÓN ===== */
let openModalEl = null;

function openModal(modal) {
  if (!modal) return;
  if (openModalEl && openModalEl !== modal) closeModal(openModalEl, false);
  state.lastFocus = state.lastFocus || document.activeElement;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  openModalEl = modal;
  document.body.classList.add('is-locked');
  const dialog = $('.modal__dialog', modal);
  if (dialog) dialog.scrollTop = 0;
  const closeBtn = $('.modal__close', modal);
  if (closeBtn) setTimeout(() => closeBtn.focus(), 50);
}

function closeModal(modal = openModalEl, restoreFocus = true) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (modal.id === 'productModal') state.pd = null;
  if (openModalEl === modal) openModalEl = null;
  if (!openModalEl && !isDrawerOpen()) document.body.classList.remove('is-locked');
  if (restoreFocus && state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus();
  }
  if (restoreFocus) state.lastFocus = null;
}

function openProduct(id) {
  const product = findProduct(id);
  if (!product) return;
  if (isDrawerOpen()) closeCart(false);
  state.pd = isBean(product)
    ? { id, size: '250g', grind: 'phin', qty: 1, note: '' }
    : {
      id,
      size: product.prices.STD ? 'STD' : 'M',
      sugar: 100,
      ice: product.hotOnly ? 0 : 100,
      qty: 1,
      note: ''
    };
  renderProductModal();
  openModal($('#productModal'));
}

function segHtml(name, options, current, disabled = false) {
  return `<div class="seg" role="radiogroup">${options.map((opt) => {
    const id = `pd-${name}-${opt.value}`;
    return `<input type="radio" id="${id}" name="pd-${name}" value="${opt.value}" ${String(opt.value) === String(current) ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      <label for="${id}">${opt.label}${opt.extra ? `<small>${opt.extra}</small>` : ''}</label>`;
  }).join('')}</div>`;
}

function pdUnitPrice() {
  const product = findProduct(state.pd.id);
  return product.prices[state.pd.size] || basePrice(product);
}

function renderProductModal() {
  const body = $('#productModalBody');
  if (!body || !state.pd) return;
  const product = findProduct(state.pd.id);
  const pd = state.pd;
  const name = tx(product.name);
  const bean = isBean(product);
  const pct = [0, 50, 100].map((v) => ({ value: v, label: `${v}%` }));

  let options;
  if (bean) {
    const weights = ['250g', '500g'].map((w) => ({ value: w, label: w, extra: formatPrice(product.prices[w]) }));
    const grinds = GRINDS.map((g) => ({ value: g, label: t(`grind_${g}`) }));
    options = `
          <div class="option-group">
            <span class="option-group__label">${t('weight')}</span>
            ${segHtml('size', weights, pd.size)}
          </div>
          <div class="option-group">
            <span class="option-group__label">${t('grind')}</span>
            ${segHtml('grind', grinds, pd.grind)}
          </div>`;
  } else {
    const sizeOptions = product.prices.STD
      ? [{ value: 'STD', label: t('sizeStd'), extra: formatPrice(product.prices.STD) }]
      : [
        { value: 'M', label: 'M', extra: formatPrice(product.prices.M) },
        { value: 'L', label: 'L', extra: formatPrice(product.prices.L) }
      ];
    const iceOptions = product.hotOnly ? [{ value: 0, label: t('hot') }] : pct;
    options = `
          <div class="option-group">
            <span class="option-group__label">${t('size')}</span>
            ${segHtml('size', sizeOptions, pd.size)}
          </div>
          <div class="option-group">
            <span class="option-group__label">${t('sugar')}</span>
            ${segHtml('sugar', pct, pd.sugar)}
          </div>
          <div class="option-group">
            <span class="option-group__label">${t('ice')} ${product.hotOnly ? `<small>— ${t('hotOnly')}</small>` : ''}</span>
            ${segHtml('ice', iceOptions, pd.ice)}
          </div>`;
  }

  body.innerHTML = `
    <div class="pd">
      <div class="pd__media">
        <img src="${product.img}" alt="${name}">
        <span class="product-card__badges">${badgesHtml(product)}</span>
        <section class="pd__howto">
          <h3>${bean ? t('howToBean') : t('howTo')}</h3>
          <p>${tx(product.howTo)}</p>
        </section>
      </div>
      <div class="pd__body">
        <p class="eyebrow">${tx(CATEGORIES[product.cat])}</p>
        <h2 class="pd__title" id="pdTitle">${name}</h2>
        <p class="pd__intro">${tx(product.story)}</p>
        <p class="pd__bean">${tx(product.bean)}</p>

        <section class="pd__section">
          <h3>${t('flavor')}</h3>
          <div class="pd__meters">${metersHtml(product)}</div>
        </section>

        <section class="pd__section">
          <h3>${bean ? t('customizeBean') : t('customize')}</h3>
          ${options}
          <div class="option-group">
            <span class="option-group__label" id="pdQtyLabel">${t('qty')}</span>
            <div class="qty qty--lg" role="group" aria-labelledby="pdQtyLabel">
              <button type="button" id="pdMinus" aria-label="${t('decrease')}">−</button>
              <output id="pdQty" aria-live="polite">${pd.qty}</output>
              <button type="button" id="pdPlus" aria-label="${t('increase')}">+</button>
            </div>
          </div>
          <div class="field">
            <label for="pdNote">${t('note')}</label>
            <textarea class="textarea textarea--sm" id="pdNote" maxlength="120" placeholder="${bean ? t('notePhBean') : t('notePh')}">${escapeHtml(pd.note)}</textarea>
          </div>
        </section>

        <div class="pd__buy">
          <span class="muted">${t('total')}</span>
          <button class="pd__share" type="button" id="pdShare" aria-label="${bean ? t('shareBean') : t('share')}" title="${bean ? t('shareBean') : t('share')}">${ICON.share}</button>
          <span class="pd__total" id="pdTotal">${formatPrice(pdUnitPrice() * pd.qty)}</span>
          <div class="pd__buy-actions">
            <button class="btn btn--outline" type="button" id="pdAdd">${ICON.cart}<span>${t('addToCart')}</span></button>
            <button class="btn btn--primary" type="button" id="pdBuy">${t('buyNow')}</button>
          </div>
        </div>
      </div>
    </div>`;

  bindProductModal();
}

function bindProductModal() {
  const body = $('#productModalBody');
  const pd = state.pd;
  const updateTotal = () => {
    $('#pdQty', body).textContent = pd.qty;
    $('#pdTotal', body).textContent = formatPrice(pdUnitPrice() * pd.qty);
  };

  body.addEventListener('change', onPdChange);
  function onPdChange(event) {
    if (!state.pd) return;
    const input = event.target;
    if (input.name === 'pd-size') state.pd.size = input.value;
    if (input.name === 'pd-sugar') state.pd.sugar = Number(input.value);
    if (input.name === 'pd-ice') state.pd.ice = Number(input.value);
    if (input.name === 'pd-grind') state.pd.grind = input.value;
    updateTotal();
  }
  /* Gỡ listener cũ khi render lại để tránh gắn trùng */
  body._cleanup && body._cleanup();
  body._cleanup = () => body.removeEventListener('change', onPdChange);

  $('#pdMinus', body).addEventListener('click', () => {
    pd.qty = Math.max(1, pd.qty - 1);
    updateTotal();
  });
  $('#pdPlus', body).addEventListener('click', () => {
    pd.qty = Math.min(20, pd.qty + 1);
    updateTotal();
  });
  $('#pdNote', body).addEventListener('input', (event) => {
    pd.note = event.target.value;
  });
  $('#pdAdd', body).addEventListener('click', () => {
    addToCart({ ...pd });
    closeModal($('#productModal'), false);
    state.lastFocus = null;
    openCart();
  });
  $('#pdBuy', body).addEventListener('click', () => {
    addToCart({ ...pd }, false);
    closeModal($('#productModal'), false);
    openCheckout();
  });
  $('#pdShare', body).addEventListener('click', () => shareProduct(pd.id));
}

function shareProduct(id) {
  const url = new URL(`menu.html?item=${encodeURIComponent(id)}`, window.location.href).href;
  const fallbackCopy = () => {
    const area = document.createElement('textarea');
    area.value = url;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    area.remove();
    showToast(ok ? t('linkCopied') : `${t('linkFailed')}${escapeHtml(url)}`);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(() => showToast(t('linkCopied'))).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

/* ===== 09. GIỎ HÀNG ===== */
const cartKey = (item) => [item.id, item.size, item.sugar, item.ice, item.grind, (item.note || '').trim()].join('|');

function saveCart() {
  storage.set(STORAGE_KEYS.cart, state.cart);
}

function itemUnitPrice(item) {
  const product = findProduct(item.id);
  if (!product) return 0;
  return product.prices[item.size] || basePrice(product);
}

function cartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function computeTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + itemUnitPrice(item) * item.qty, 0);
  const rate = state.voucher ? VOUCHERS[state.voucher] || 0 : 0;
  const discount = Math.round(subtotal * rate);
  const shipping = state.orderType === 'table' || subtotal === 0 || subtotal >= FREE_SHIP_FROM ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

function addToCart(options, notify = true) {
  const product = findProduct(options.id);
  if (!product) return;
  const note = (options.note || '').trim().slice(0, 120);
  const qty = options.qty || 1;
  const item = isBean(product)
    ? {
      id: options.id,
      size: product.prices[options.size] ? options.size : '250g',
      grind: GRINDS.includes(options.grind) ? options.grind : 'phin',
      note,
      qty
    }
    : {
      id: options.id,
      size: options.size || (product.prices.STD ? 'STD' : 'M'),
      sugar: options.sugar !== undefined ? options.sugar : 100,
      ice: product.hotOnly ? 0 : (options.ice !== undefined ? options.ice : 100),
      note,
      qty
    };
  item.key = cartKey(item);
  const existing = state.cart.find((entry) => entry.key === item.key);
  if (existing) {
    existing.qty = Math.min(50, existing.qty + item.qty);
  } else {
    state.cart.push(item);
  }
  saveCart();
  renderCart(true);
  if (notify) showToast(`${t('added')}: ${tx(product.name)} × ${item.qty}`);
}

function optionLabel(item) {
  const product = findProduct(item.id);
  if (isBean(product)) return `${item.size} · ${t(`grind_${item.grind}`)}`;
  const size = item.size === 'STD' ? t('sizeStd') : `Size ${item.size}`;
  const ice = product && product.hotOnly ? t('hot') : `${t('ice')} ${item.ice}%`;
  return `${size} · ${t('sugar')} ${item.sugar}% · ${ice}`;
}

function renderCart(bump = false) {
  const count = cartCount();

  $$('.js-cart-count').forEach((badge) => {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.classList.toggle('has-items', count > 0);
    if (bump && count > 0) {
      badge.classList.remove('is-bump');
      void badge.offsetWidth; /* khởi động lại animation */
      badge.classList.add('is-bump');
    }
  });

  const body = $('#cartBody');
  if (!body) return;

  $('#cartCount').textContent = count ? `(${count} ${t('items')})` : '';
  const foot = $('#cartFoot');

  if (!state.cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        ${ICON.cart}
        <p><strong>${t('cartEmpty')}</strong><br>${t('cartEmptyText')}</p>
        <a class="btn btn--dark btn--sm" href="menu.html">${t('cartEmptyCta')}</a>
      </div>`;
    foot.style.display = 'none';
    return;
  }

  foot.style.display = '';
  body.innerHTML = state.cart.map((item) => {
    const product = findProduct(item.id);
    if (!product) return '';
    const name = tx(product.name);
    return `
      <div class="cart-item" data-key="${escapeHtml(item.key)}">
        <img src="${product.img}" alt="${name}" loading="lazy">
        <div>
          <div class="cart-item__top">
            <div>
              <div class="cart-item__name">${name}</div>
              <div class="cart-item__opts">${optionLabel(item)}</div>
              ${item.note ? `<div class="cart-item__note">“${escapeHtml(item.note)}”</div>` : ''}
            </div>
            <button class="remove-btn" type="button" data-action="remove" aria-label="${t('remove')}: ${name}">${ICON.trash}</button>
          </div>
          <div class="cart-item__bottom">
            <div class="qty" role="group" aria-label="${t('qty')}">
              <button type="button" data-action="dec" aria-label="${t('decrease')}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-action="inc" aria-label="${t('increase')}">+</button>
            </div>
            <span class="cart-item__price">${formatPrice(itemUnitPrice(item) * item.qty)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  const totals = computeTotals();
  const left = FREE_SHIP_FROM - totals.subtotal;
  const progress = Math.min(100, (totals.subtotal / FREE_SHIP_FROM) * 100);
  $('#shipHint').hidden = state.orderType === 'table';
  $('#shipHint').innerHTML = `${left > 0 ? t('freeShipLeft', formatPrice(left)) : t('freeShipDone')}
    <div class="ship-progress"><i style="width: ${progress}%"></i></div>`;
  $('#cartTotals').innerHTML = totalsHtml(totals);

  const note = $('#orderNote');
  if (note && document.activeElement !== note) note.value = state.orderNote;
}

function totalsHtml(totals) {
  return `
    <div class="totals__row"><span>${t('subtotal')}</span><span>${formatPrice(totals.subtotal)}</span></div>
    ${totals.discount ? `<div class="totals__row totals__row--discount"><span>${t('discount')} (${state.voucher})</span><span>−${formatPrice(totals.discount)}</span></div>` : ''}
    ${state.orderType === 'table' ? '' : `<div class="totals__row"><span>${t('shipping')}</span><span>${totals.shipping ? formatPrice(totals.shipping) : t('free')}</span></div>`}
    <div class="totals__row totals__row--total"><span>${t('total')}</span><span>${formatPrice(totals.total)}</span></div>`;
}

function isDrawerOpen() {
  const drawer = $('#cartDrawer');
  return Boolean(drawer && drawer.classList.contains('is-open'));
}

function openCart() {
  const drawer = $('#cartDrawer');
  if (!drawer) return;
  state.lastFocus = state.lastFocus || document.activeElement;
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  $('#overlay').classList.add('is-visible');
  document.body.classList.add('is-locked');
  setTimeout(() => $('#cartClose').focus(), 60);
}

function closeCart(restoreFocus = true) {
  const drawer = $('#cartDrawer');
  if (!drawer) return;
  drawer.classList.remove('is-open');
  drawer.setAttribute('aria-hidden', 'true');
  $('#overlay').classList.remove('is-visible');
  if (!openModalEl) document.body.classList.remove('is-locked');
  if (restoreFocus && state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
  if (restoreFocus) state.lastFocus = null;
}

function initCart() {
  const body = $('#cartBody');
  if (!body) return;

  body.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const row = button.closest('.cart-item');
    const item = state.cart.find((entry) => entry.key === row.dataset.key);
    if (!item) return;
    const action = button.dataset.action;
    if (action === 'inc') item.qty = Math.min(50, item.qty + 1);
    if (action === 'dec') item.qty -= 1;
    if (action === 'remove' || item.qty <= 0) {
      state.cart = state.cart.filter((entry) => entry !== item);
      if (action === 'remove') showToast(t('removed'));
    }
    saveCart();
    renderCart();
  });

  $('#orderNote').addEventListener('input', (event) => {
    state.orderNote = event.target.value;
    storage.set(STORAGE_KEYS.note, state.orderNote);
  });

  $('#cartClose').addEventListener('click', () => closeCart());
  $('#overlay').addEventListener('click', () => closeCart());
  $('#checkoutBtn').addEventListener('click', () => {
    closeCart(false);
    openCheckout();
  });

  /* Đồng bộ giỏ hàng giữa nhiều tab đang mở */
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.cart) {
      state.cart = storage.get(STORAGE_KEYS.cart, []);
      renderCart();
    }
  });
}

/* ===== 10. THANH TOÁN ===== */
const PHONE_RE = /^0\d{9}$/;

function openCheckout() {
  const modal = $('#checkoutModal');
  if (!modal) return;
  if (!state.cart.length) {
    showToast(t('cartEmptyWarn'));
    return;
  }
  $('#checkoutMain').style.display = '';
  $('#checkoutSuccess').classList.remove('is-visible');
  modal.classList.remove('is-done');
  setOrderType(state.orderType);
  renderCheckoutSummary();
  openModal(modal);
}

function renderCheckoutSummary() {
  const list = $('#coList');
  if (!list) return;
  list.innerHTML = state.cart.map((item) => {
    const product = findProduct(item.id);
    if (!product) return '';
    return `<li><span>${tx(product.name)} × ${item.qty}<small>${optionLabel(item)}</small></span><strong>${formatPrice(itemUnitPrice(item) * item.qty)}</strong></li>`;
  }).join('');
  $('#coTotals').innerHTML = totalsHtml(computeTotals());
}

/** Chuyển giữa "Khách tại bàn" và "Khách online": ẩn/hiện trường nhập và tính lại phí giao hàng */
function setOrderType(type) {
  state.orderType = type === 'table' ? 'table' : 'online';
  storage.set(STORAGE_KEYS.orderType, state.orderType);
  const main = $('#checkoutMain');
  if (main) {
    main.dataset.type = state.orderType;
    const radio = $(`input[name="coType"][value="${state.orderType}"]`, main);
    if (radio) radio.checked = true;
    $$('[data-for] .input, [data-for] .select', main).forEach((input) => setFieldError(input, false));
  }
  renderCheckoutSummary();
  renderCart();
}

function setFieldError(input, hasError) {
  const field = input.closest('.field');
  if (field) field.classList.toggle('has-error', hasError);
  input.setAttribute('aria-invalid', String(hasError));
  return !hasError;
}

function initCheckout() {
  const form = $('#checkoutForm');
  if (!form) return;

  /* Hiện thông tin chuyển khoản khi chọn radio "Chuyển khoản" */
  $$('input[name="coPay"]', form).forEach((radio) => {
    radio.addEventListener('change', () => {
      $('#bankInfo').classList.toggle('is-visible', radio.value === 'bank' && radio.checked);
    });
  });

  /* Áp dụng mã giảm giá */
  const applyVoucher = () => {
    const input = $('#coVoucher');
    const msg = $('#coVoucherMsg');
    const code = input.value.trim().toUpperCase();
    msg.className = 'voucher-msg';
    if (!code) {
      msg.textContent = t('voucherEmpty');
      msg.classList.add('is-error');
      state.voucher = null;
    } else if (VOUCHERS[code]) {
      state.voucher = code;
      msg.textContent = t('voucherOk', code, Math.round(VOUCHERS[code] * 100));
      msg.classList.add('is-ok');
    } else {
      state.voucher = null;
      msg.textContent = t('voucherBad');
      msg.classList.add('is-error');
    }
    renderCheckoutSummary();
    renderCart();
  };
  $('#coApply').addEventListener('click', applyVoucher);
  $('#coVoucher').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyVoucher();
    }
  });

  /* Xóa lỗi khi người dùng sửa */
  $$('.input, .select', form).forEach((input) => {
    input.addEventListener('input', () => setFieldError(input, false));
  });

  $$('input[name="coType"]', form).forEach((radio) => {
    radio.addEventListener('change', () => setOrderType(radio.value));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const isTable = state.orderType === 'table';
    const name = $('#coName');
    const table = $('#coTable');
    const phone = $('#coPhone');
    const city = $('#coCity');
    const ward = $('#coWard');
    const street = $('#coStreet');

    const results = [setFieldError(name, name.value.trim().length < 2)];
    if (isTable) {
      results.push(setFieldError(table, !/^\d{1,4}$/.test(table.value.trim())));
    } else {
      results.push(
        setFieldError(phone, !PHONE_RE.test(phone.value.replace(/[\s.-]/g, ''))),
        setFieldError(city, !city.value),
        setFieldError(ward, ward.value.trim().length < 2),
        setFieldError(street, street.value.trim().length < 3)
      );
    }
    if (results.includes(false)) {
      const firstError = $('.has-error .input, .has-error .select', form);
      if (firstError) firstError.focus();
      return;
    }

    const totals = computeTotals();
    const pay = $('input[name="coPay"]:checked', form).value;
    const code = `BSV-${Date.now().toString().slice(-6)}`;
    const payText = pay === 'bank' ? t('bank') : (isTable ? t('counter') : t('cod'));
    const rows = isTable
      ? [[t('orderCode'), code], [t('customer'), escapeHtml(name.value.trim())], [t('tableNo'), escapeHtml(table.value.trim())]]
      : [[t('orderCode'), code], [t('receiver'), escapeHtml(name.value.trim())], [t('phone'), escapeHtml(phone.value.trim())],
        [t('address'), escapeHtml(`${street.value.trim()}, ${ward.value.trim()}, ${city.value}`)]];
    rows.push([t('payment'), payText], [t('total'), formatPrice(totals.total)]);
    $('#coSuccessList').innerHTML = rows.map(([label, value]) => `<li><span>${label}</span><span>${value}</span></li>`).join('');

    $('#checkoutModal').classList.add('is-done');
    $('#checkoutMain').style.display = 'none';
    const success = $('#checkoutSuccess');
    success.classList.add('is-visible');
    success.focus();
    $('.modal__dialog', $('#checkoutModal')).scrollTop = 0;

    /* Xóa giỏ hàng sau khi xác nhận */
    state.cart = [];
    state.voucher = null;
    state.orderNote = '';
    saveCart();
    storage.set(STORAGE_KEYS.note, '');
    form.reset();
    $('#coVoucherMsg').textContent = '';
    $('#bankInfo').classList.remove('is-visible');
    renderCart();
  });
}

/* ===== 11. TRANG THỰC ĐƠN ===== */
function matchesQuery(product, query) {
  if (!query) return true;
  const haystack = normalize([
    product.name.vi, product.name.en, product.bean.vi, product.bean.en, product.tags,
    product.badges.map((key) => `${BADGES[key].vi} ${BADGES[key].en}`).join(' ')
  ].join(' '));
  return normalize(query).split(/\s+/).every((word) => haystack.includes(word));
}

function sortProducts(list, sort) {
  const sorted = [...list];
  if (sort === 'price-asc') sorted.sort((a, b) => basePrice(a) - basePrice(b));
  if (sort === 'price-desc') sorted.sort((a, b) => basePrice(b) - basePrice(a));
  if (sort === 'body-desc') sorted.sort((a, b) => b.profile.body - a.profile.body);
  return sorted;
}

function renderMenu() {
  const groups = $('#menuGroups');
  if (!groups) return;
  const { query, sort, mood } = state.menu;
  const picks = mood ? MOODS[mood].picks : null;
  let shown = 0;

  $$('.menu-group', groups).forEach((group) => {
    const cat = Number(group.dataset.group);
    const list = sortProducts(
      PRODUCTS.filter((p) => p.cat === cat && matchesQuery(p, query) && (!picks || picks.includes(p.id))),
      sort
    );
    shown += list.length;
    $('.product-grid', group).innerHTML = list.map((p) => productCardHtml(p, Boolean(picks))).join('');
    group.hidden = list.length === 0;
  });

  $('#menuEmpty').classList.toggle('is-visible', shown === 0);
  applyMenuTabs();
}

/* Trên điện thoại: mỗi lần chỉ hiện một nhóm món (dạng tab) để không phải lướt quá dài.
   Khi đang tìm kiếm hoặc chọn tâm trạng thì hiện tất cả kết quả. */
const mobileMQ = window.matchMedia('(max-width: 767px)');

function isMenuTabbed() {
  return mobileMQ.matches && !state.menu.query && !state.menu.mood;
}

function menuChips() {
  return $$('#catNav .chip');
}

function currentChipIndex(chips) {
  return Math.max(0, chips.findIndex((c) => c.getAttribute('href') === `#group-${state.menu.tab}`));
}

function applyMenuTabs() {
  const groups = $('#menuGroups');
  const nav = $('#catNav');
  if (!groups || !nav) return;
  const chips = menuChips();
  if (!state.menu.tab) state.menu.tab = chips[0].getAttribute('href').replace('#group-', '');
  const tabbed = isMenuTabbed();
  groups.classList.toggle('is-tabbed', tabbed);
  chips.forEach((chip) => {
    const active = tabbed && chip.getAttribute('href') === `#group-${state.menu.tab}`;
    chip.classList.toggle('is-active', active);
    if (active) chip.setAttribute('aria-current', 'true');
    else chip.removeAttribute('aria-current');
  });
  $$('.menu-group', groups).forEach((group) => {
    group.classList.toggle('is-current', group.dataset.group === String(state.menu.tab));
  });

  let next = $('#menuNext');
  if (!next) {
    next = document.createElement('button');
    next.type = 'button';
    next.id = 'menuNext';
    next.className = 'menu-next';
    next.addEventListener('click', () => {
      const list = menuChips();
      selectMenuTab(list[(currentChipIndex(list) + 1) % list.length]);
    });
    groups.after(next);
  }
  const nextChip = chips[(currentChipIndex(chips) + 1) % chips.length];
  next.hidden = !tabbed;
  next.innerHTML = `<span>${t('nextGroup')}</span><strong>${nextChip.querySelector('span').textContent}</strong><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
}

function selectMenuTab(chip) {
  state.menu.tab = chip.getAttribute('href').replace('#group-', '');
  applyMenuTabs();
  const nav = $('#catNav');
  const header = $('.site-header');
  const headerH = header ? header.offsetHeight : 0;
  const groupsTop = $('#menuGroups').getBoundingClientRect().top + window.scrollY - headerH - nav.offsetHeight - 8;
  if (window.scrollY > groupsTop) window.scrollTo({ top: groupsTop, behavior: 'smooth' });
  nav.scrollTo({ left: chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
}

function renderMoodResult() {
  const box = $('#moodResult');
  if (!box) return;
  const mood = state.menu.mood;

  $$('#moodGroup [data-mood]').forEach((btn) => {
    const active = btn.dataset.mood === mood;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (!mood) {
    box.classList.remove('is-visible');
    box.innerHTML = '';
    return;
  }

  const data = MOODS[mood];
  box.innerHTML = `
    <p class="eyebrow eyebrow--light">${t('moodFor')}</p>
    <p class="mood-result__quote">${tx(data.quote)}</p>
    <div class="mood-result__picks">
      ${data.picks.map((id) => {
        const p = findProduct(id);
        return `<button class="mood-pick js-open-product" type="button" data-id="${id}">
          <img src="${p.img}" alt="" loading="lazy">
          <span><strong>${tx(p.name)}</strong><span>${formatPrice(basePrice(p))}</span></span>
        </button>`;
      }).join('')}
    </div>
    <div class="mood-result__actions">
      <button class="btn btn--primary btn--sm" type="button" id="moodAddBoth">${ICON.cart}${t('addBoth')}</button>
      <button class="btn btn--ghost-light btn--sm" type="button" id="moodClear">${t('viewAll')}</button>
    </div>`;
  box.classList.add('is-visible');

  $('#moodClear').addEventListener('click', () => setMood(null));
  $('#moodAddBoth').addEventListener('click', () => {
    data.picks.forEach((id) => addToCart({ id }));
  });
}

function setMood(mood) {
  state.menu.mood = mood && MOODS[mood] ? mood : null;
  const url = new URL(window.location.href);
  if (state.menu.mood) url.searchParams.set('mood', state.menu.mood);
  else url.searchParams.delete('mood');
  url.searchParams.delete('item');
  try {
    window.history.replaceState(null, '', url.href);
  } catch (error) {
    /* Một số trình duyệt chặn replaceState với file:// — bỏ qua */
  }
  renderMoodResult();
  renderMenu();
}

function initMenuPage() {
  const groups = $('#menuGroups');
  if (!groups) return;

  const params = new URLSearchParams(window.location.search);
  const moodParam = params.get('mood');
  if (moodParam && MOODS[moodParam]) state.menu.mood = moodParam;

  $$('#moodGroup [data-mood]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMood(state.menu.mood === btn.dataset.mood ? null : btn.dataset.mood);
    });
  });

  const search = $('#menuSearch');
  search.addEventListener('input', () => {
    state.menu.query = search.value;
    renderMenu();
  });

  const sort = $('#menuSort');
  sort.addEventListener('change', () => {
    state.menu.sort = sort.value;
    renderMenu();
  });

  /* Thanh nhóm món: hiện số món của mỗi nhóm; trên điện thoại hoạt động như tab */
  menuChips().forEach((chip) => {
    const cat = Number(chip.getAttribute('href').replace('#group-', ''));
    const count = PRODUCTS.filter((p) => p.cat === cat).length;
    chip.insertAdjacentHTML('beforeend', `<span class="chip__count" aria-hidden="true">${count}</span>`);
    chip.addEventListener('click', (event) => {
      if (!isMenuTabbed()) return;
      event.preventDefault();
      selectMenuTab(chip);
    });
  });
  mobileMQ.addEventListener('change', applyMenuTabs);

  renderMenu();
  renderMoodResult();

  if (state.menu.mood) {
    setTimeout(() => $('#moodGroup').scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  }

  /* Mở modal món khi có ?item=... (từ liên kết chia sẻ hoặc liên kết ngữ cảnh) */
  const itemParam = params.get('item');
  if (itemParam && findProduct(itemParam)) {
    setTimeout(() => openProduct(itemParam), 350);
  }
}

/* ===== 12. TRANG KHÁM PHÁ ===== */
/* Trên điện thoại các hàng thẻ chuyển thành dải vuốt ngang, kèm chấm vị trí bên dưới */
function initSwipeRows() {
  $$('.m-swipe').forEach((row) => {
    const items = Array.from(row.children);
    if (items.length < 2) return;
    const dots = document.createElement('div');
    dots.className = 'm-dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', t('swipeHint'));
    dots.innerHTML = items.map((_, i) => `<button type="button" aria-label="${i + 1} / ${items.length}"></button>`).join('');
    row.after(dots);
    const buttons = $$('button', dots);
    const update = () => {
      const step = (items[1].offsetLeft - items[0].offsetLeft) || 1;
      const max = row.scrollWidth - row.clientWidth;
      const idx = row.scrollLeft >= max - 4 ? items.length - 1 : Math.round(row.scrollLeft / step);
      buttons.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      row.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
    }));
    row.addEventListener('scroll', update, { passive: true });
    update();
  });
}

function initDetailPage() {
  const links = $$('.subnav__link');
  if (links.length && 'IntersectionObserver' in window) {
    const sections = links.map((link) => $(link.getAttribute('href'))).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) => {
            const active = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((section) => spy.observe(section));
  }

  /* Thanh chỉ số giống hạt chạy khi cuộn tới */
  const bars = $$('.bar__fill[data-value]');
  if (bars.length) {
    const fill = (bar) => { bar.style.width = `${Number(bar.dataset.value) * 20}%`; };
    if ('IntersectionObserver' in window) {
      const barObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            fill(entry.target);
            barObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      bars.forEach((bar) => barObserver.observe(bar));
    } else {
      bars.forEach(fill);
    }
  }

  /* Quy trình 4 công đoạn: nút "Tìm hiểu thêm" mở nội dung của cả 4 bước (dùng được trên màn hình cảm ứng) */
  const processList = $('#processList');
  const processToggle = $('#processToggle');
  if (processList && processToggle) {
    processToggle.addEventListener('click', () => {
      const open = processList.classList.toggle('is-expanded');
      processToggle.setAttribute('aria-expanded', String(open));
    });
  }

  initSwipeRows();

  /* Hiệu ứng sóng nhạc khi phát audio */
  const audio = $('#ambienceAudio');
  const eq = $('#audioEq');
  if (audio && eq) {
    audio.volume = 0.6;
    audio.addEventListener('play', () => eq.classList.add('is-playing'));
    audio.addEventListener('pause', () => eq.classList.remove('is-playing'));
    audio.addEventListener('ended', () => eq.classList.remove('is-playing'));
  }
}

/* ===== 13. TRANG LIÊN HỆ ===== */
function initContactPage() {
  const form = $('#contactForm');
  if (!form) return;

  const message = $('#cMessage');
  const counter = $('#cCounter');
  const validate = () => setFieldError(message, message.value.trim().length < 10);

  message.addEventListener('input', () => {
    counter.textContent = `${message.value.length}/500`;
    if (message.closest('.field').classList.contains('has-error')) validate();
  });
  message.addEventListener('blur', () => {
    if (message.value) validate();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) {
      message.focus();
      return;
    }
    $('#contactFormWrap').hidden = true;
    const success = $('#contactSuccess');
    success.classList.add('is-visible');
    success.focus();
    showToast(t('sent'));
  });

  $('#contactReset').addEventListener('click', () => {
    form.reset();
    counter.textContent = '0/500';
    setFieldError(message, false);
    $('#contactSuccess').classList.remove('is-visible');
    $('#contactFormWrap').hidden = false;
    message.focus();
  });
}

/* ===== 14. KHỞI CHẠY ===== */
function initGlobalEvents() {
  /* Ủy quyền sự kiện (event delegation) cho các nút xuất hiện trên nhiều trang */
  document.addEventListener('click', (event) => {
    const openProductBtn = event.target.closest('.js-open-product');
    if (openProductBtn) {
      state.lastFocus = openProductBtn;
      openProduct(openProductBtn.dataset.id);
      return;
    }

    const quickAdd = event.target.closest('.js-quick-add');
    if (quickAdd) {
      addToCart({ id: quickAdd.dataset.id });
      return;
    }

    const openCartBtn = event.target.closest('.js-open-cart');
    if (openCartBtn) {
      state.lastFocus = openCartBtn;
      openCart();
      return;
    }

    if (event.target.closest('[data-close-modal]')) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (openModalEl) closeModal();
    else if (isDrawerOpen()) closeCart();
  });
}

function init() {
  injectSharedComponents();
  initImageFallback();
  initHeader();
  initLanguageToggle();
  initGlobalEvents();
  initCart();
  initCheckout();
  initMenuPage();
  initDetailPage();
  initContactPage();
  applyLanguage();   // Áp dụng ngôn ngữ đã lưu + vẽ các phần động
  initReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
