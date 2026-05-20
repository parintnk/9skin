# สรุปผล PageSpeed Insights — www.9skin999.com (Mobile)
**วันที่วิเคราะห์:** 21 พ.ค. 2026, 02:21 น. | อุปกรณ์จำลอง: Moto G Power | เครือข่าย: Slow 4G

---

## 📊 คะแนนรวม

| หมวด | คะแนน | สถานะ |
|------|--------|--------|
| Performance | ต่ำมาก (แดง) | ❌ |
| Accessibility | ต่ำ (แดง) | ❌ |
| Best Practices | 100 | ✅ |
| SEO | 100 | ✅ |

---

## ⏱️ Core Web Vitals (Mobile)

| Metric | ค่าที่วัดได้ | เกณฑ์ดี | สถานะ |
|--------|------------|---------|--------|
| First Contentful Paint (FCP) | **6.8 วินาที** | < 1.8s | 🔴 แย่มาก |
| Largest Contentful Paint (LCP) | **10.7 วินาที** | < 2.5s | 🔴 แย่มาก |
| Total Blocking Time (TBT) | **310 ms** | < 200ms | 🟠 ปานกลาง |
| Cumulative Layout Shift (CLS) | **0** | < 0.1 | 🟢 ดี |
| Speed Index | **7.6 วินาที** | < 3.4s | 🔴 แย่มาก |

> Desktop ดีกว่ามาก: FCP 1.1s, LCP 1.9s, TBT 250ms — ปัญหาหนักอยู่ที่ **มือถือ** เป็นหลัก

---

## 🔴 ปัญหาหลัก (Insights) — ต้องแก้ด่วน

### 1. Render-Blocking Requests — ประหยัดได้ถึง **6,060 ms**
ไฟล์ CSS 2 ไฟล์กำลังบล็อกการแสดงผลหน้าเว็บ ทำให้ผู้ใช้รอนานมากก่อนจะเห็นอะไร

- `2241675e4dd94bbd.css` — 47,604 bytes / ใช้เวลา 1,020 ms
- `148bb96fe2e0e883.css` — 10,002 bytes / ใช้เวลา 510 ms

**วิธีแก้:** ใช้ `<link rel="preload">` หรือย้าย CSS ที่ไม่จำเป็นสำหรับ above-the-fold ไปโหลดแบบ defer / inline เฉพาะ critical CSS

---

### 2. Network Dependency Tree (Critical Path) — Latency สูงสุด **2,088 ms**
เว็บไซต์โหลด font ไฟล์ `.woff2` มากถึง **20+ ไฟล์** พร้อมกัน แต่ละไฟล์ใช้เวลา ~1,860–2,088 ms และมีขนาดรวมหลายร้อย KiB รวมถึง Google Translate CSS จาก `gstatic.com` อีก 1,391 ms

**วิธีแก้:**
- ลด font weight/variant ที่ไม่ได้ใช้ลง (ตอนนี้โหลด 20+ weight)
- เพิ่ม `<link rel="preconnect" href="https://translate.google.com">` (ประหยัด LCP ได้ ~300ms)
- ใช้ `font-display: swap` เพื่อไม่ให้ font blocking การ render

---

### 3. LCP Breakdown — ตัว LCP element ถูก delay นาน
LCP element คือ `<img alt="9skin">` (รูปหลักบนมือถือ) มีการแบ่ง:

| ช่วง | ระยะเวลา |
|------|---------|
| Time to first byte | 0 ms ✅ |
| Resource load delay | **820 ms** ❌ |
| Resource load duration | 30 ms ✅ |
| Element render delay | **1,050 ms** ❌ |

**วิธีแก้:** ลด render delay โดยแก้ปัญหา render-blocking CSS ก่อน และลด JavaScript blocking main thread

---

### 4. Forced Reflow — **186 ms**
JavaScript กำลัง query geometric properties (เช่น `offsetWidth`) หลังจาก style เปลี่ยน ทำให้ browser ต้อง recalculate layout ซ้ำ

**วิธีแก้:** อ่าน layout properties ทั้งหมดก่อน แล้วค่อย set style ทีหลัง (batch reads before writes)

---

### 5. Third-Party Scripts — ส่งผลกระทบสูง

| Script | ขนาด | Main Thread |
|--------|------|-------------|
| Google Tag Manager (gtm.js) | 271 KB รวม | 173 ms |
| Google Translate API | 155 KB | 117 ms |
| รวมทั้งหมด | ~440 KB | ~290 ms |

**วิธีแก้:** Defer การโหลด GTM และ Google Translate ให้โหลดหลังจาก page interactive แล้ว หรือใช้ Façade pattern

---

## 🟠 ปัญหา Diagnostics (ต้องปรับปรุง)

### 6. Reduce Unused CSS — ประหยัดได้ **35 KiB**
ไฟล์ `2241675e4dd94bbd.css` มีขนาด 36 KB แต่มี unused CSS ถึง ~36 KB (เกือบทั้งหมด!)

**วิธีแก้:** ใช้ PurgeCSS หรือ Tailwind CSS purge mode เพื่อลบ CSS ที่ไม่ได้ใช้ออก

---

### 7. Reduce Unused JavaScript — ประหยัดได้ **253 KiB**

| ไฟล์ | ขนาด | ส่วนที่ไม่ใช้ |
|------|------|------------|
| GTM (gtm.js) | 112 KB | 70.5 KB |
| gtag.js | 158 KB | 66.1 KB |
| translate.googleapis.com | 122 KB | 96.3 KB |
| 0987e5a35484a814.js (1st party) | 71 KB | 26.3 KB |

**วิธีแก้:** Code splitting, lazy loading, และ defer third-party scripts

---

### 8. Legacy JavaScript — เสียพื้นที่ **14 KiB** เปล่า
ไฟล์ `0987e5a35484a814.js` มี polyfills สำหรับ browser เก่า เช่น `Array.prototype.at`, `Array.prototype.flat`, `Object.fromEntries` ซึ่ง browser ปัจจุบันรองรับอยู่แล้ว

**วิธีแก้:** ตั้งค่า browserslist ให้ target modern browsers เท่านั้น ไม่ต้อง transpile / polyfill features ที่รองรับแล้ว

---

### 9. DOM Size ใหญ่เกินไป — **1,150 elements**
DOM ขนาดใหญ่ทำให้ style calculation และ layout reflow ช้า

**วิธีแก้:** ใช้ virtual scrolling สำหรับ list/carousel ยาวๆ, lazy render components ที่อยู่ below fold

---

### 10. Long Main Thread Tasks — พบ **6 tasks** ที่นานเกินไป

| ไฟล์ | Start Time | Duration |
|------|-----------|---------|
| 0987e5a35484a814.js | 8,160 ms | **246 ms** |
| www.9skin999.com/ | 1,005 ms | 114 ms |
| gtag/js (GTM) | 12,215 ms | 146 ms |
| gtm.js | 10,265 ms | 75 ms |
| translate.googleapis.com | 11,283 ms | 118 ms |

**วิธีแก้:** Break up long tasks ด้วย `setTimeout`, `scheduler.yield()` หรือ Web Workers

---

### 11. Minimize Main Thread Work — รวม **2.4 วินาที**

| ประเภท | เวลา |
|--------|------|
| Style & Layout | 884 ms |
| Script Evaluation | 520 ms |
| Other | 499 ms |
| Script Parsing & Compilation | 250 ms |
| Rendering | 146 ms |

---

### 12. Non-Composited Animation — Google Translate spinner
Animation `stroke-dashoffset` ของ Google Translate spinner ใช้ CSS property ที่ไม่รองรับ GPU compositing ทำให้กระตุก

**วิธีแก้:** ใช้ `transform` หรือ `opacity` แทน หรือเพิ่ม `will-change: transform` (แต่นี่เป็น code จาก Google Translate)

---

## 🔐 ปัญหาด้าน Security (Best Practices)

แม้คะแนน Best Practices จะได้ **100** แต่มีการแจ้งเตือนด้านความปลอดภัยที่ควรพิจารณา:

| ปัญหา | ความรุนแรง | รายละเอียด |
|-------|-----------|-----------|
| ไม่มี `object-src` ใน CSP | 🔴 High | เปิดโอกาสให้ inject plugin อันตราย |
| `'unsafe-inline'` ใน script-src | 🔴 High | ช่องโหว่ XSS |
| Host allowlist ใน CSP | 🔴 High | ถูก bypass ได้ง่าย |
| ไม่มี COOP header | 🔴 High | ไม่ได้ isolate window จาก cross-origin |
| ไม่มี X-Frame-Options / frame-ancestors | 🔴 High | เสี่ยง Clickjacking |
| ไม่มี Trusted Types directive | 🔴 High | ช่องโหว่ DOM-based XSS |
| HSTS ขาด `includeSubDomains` | 🟠 Medium | subdomain ไม่ได้รับการคุ้มครอง |
| HSTS ขาด `preload` | 🟠 Medium | ไม่ได้ถูก preload ใน browser list |

---

## ♿ ปัญหา Accessibility (Contrast)

มีข้อความหลายจุดที่มี contrast ratio ต่ำเกินไป ทำให้อ่านยากสำหรับผู้มีปัญหาการมองเห็น ได้แก่:

- `text-[11px]` สีทอง (`--brand-gold`) บนพื้นหลัง section #s3 — "Skin problems"
- `text-[10px]` สีทองใน section #s3 และ #s5 หลายจุด
- ข้อความในส่วนเปรียบเทียบ "醫美療程 / 傳統美容" (section #s5) — opacity 0.78 บน background อ่อน
- Buttons "醫美療程" และ "傳統美容" — font-size 11px + สีอ่อน
- ข้อความใน Footer sections

**วิธีแก้:** เพิ่ม contrast ratio ให้ผ่าน WCAG AA (≥ 4.5:1 สำหรับ normal text, ≥ 3:1 สำหรับ large text) โดยเฉพาะสีทอง `--brand-gold` บน background อ่อน

---

## ✅ สิ่งที่ทำได้ดีแล้ว

- Server response time เร็วมาก **(6 ms)** ไม่มี redirect
- ใช้ text compression แล้ว
- LCP image มี `fetchpriority="high"` แล้ว ✅
- ไม่มี lazy-load บน LCP image ✅
- Viewport meta tag ถูกต้อง
- CSS และ JS ผ่านการ minify แล้ว
- ไม่มี duplicated JavaScript
- Cache lifetime ใช้ได้ดี
- CLS = 0 (ไม่มีการกระโดดของ layout) ✅
- SEO 100 คะแนน ✅

---

## 🎯 แผนการแก้ไขตามความสำคัญ

**Priority 1 — ผลกระทบสูงสุด (ทำก่อน)**
1. แก้ Render-blocking CSS — ใช้ critical CSS inline + defer ส่วนที่เหลือ
2. ลดจำนวน font variants (ตอนนี้โหลด 20+ ไฟล์ รวม ~1 MB)
3. Defer/lazy-load Google Translate และ GTM

**Priority 2 — ปานกลาง**
4. PurgeCSS — ลบ unused CSS 35 KB ออก
5. อัปเดต Next.js config ให้ไม่ส่ง legacy polyfills ไปยัง modern browsers
6. เพิ่ม `preconnect` สำหรับ translate.google.com

**Priority 3 — ความปลอดภัย**
7. เพิ่ม Security Headers: CSP, COOP, X-Frame-Options, HSTS ที่สมบูรณ์
8. แก้ contrast ของข้อความสีทองและข้อความขนาดเล็ก# สรุปผล PageSpeed Insights — www.9skin999.com (Mobile)
**วันที่วิเคราะห์:** 21 พ.ค. 2026, 02:21 น. | อุปกรณ์จำลอง: Moto G Power | เครือข่าย: Slow 4G

---

## 📊 คะแนนรวม

| หมวด | คะแนน | สถานะ |
|------|--------|--------|
| Performance | ต่ำมาก (แดง) | ❌ |
| Accessibility | ต่ำ (แดง) | ❌ |
| Best Practices | 100 | ✅ |
| SEO | 100 | ✅ |

---

## ⏱️ Core Web Vitals (Mobile)

| Metric | ค่าที่วัดได้ | เกณฑ์ดี | สถานะ |
|--------|------------|---------|--------|
| First Contentful Paint (FCP) | **6.8 วินาที** | < 1.8s | 🔴 แย่มาก |
| Largest Contentful Paint (LCP) | **10.7 วินาที** | < 2.5s | 🔴 แย่มาก |
| Total Blocking Time (TBT) | **310 ms** | < 200ms | 🟠 ปานกลาง |
| Cumulative Layout Shift (CLS) | **0** | < 0.1 | 🟢 ดี |
| Speed Index | **7.6 วินาที** | < 3.4s | 🔴 แย่มาก |

> Desktop ดีกว่ามาก: FCP 1.1s, LCP 1.9s, TBT 250ms — ปัญหาหนักอยู่ที่ **มือถือ** เป็นหลัก

---

## 🔴 ปัญหาหลัก (Insights) — ต้องแก้ด่วน

### 1. Render-Blocking Requests — ประหยัดได้ถึง **6,060 ms**
ไฟล์ CSS 2 ไฟล์กำลังบล็อกการแสดงผลหน้าเว็บ ทำให้ผู้ใช้รอนานมากก่อนจะเห็นอะไร

- `2241675e4dd94bbd.css` — 47,604 bytes / ใช้เวลา 1,020 ms
- `148bb96fe2e0e883.css` — 10,002 bytes / ใช้เวลา 510 ms

**วิธีแก้:** ใช้ `<link rel="preload">` หรือย้าย CSS ที่ไม่จำเป็นสำหรับ above-the-fold ไปโหลดแบบ defer / inline เฉพาะ critical CSS

---

### 2. Network Dependency Tree (Critical Path) — Latency สูงสุด **2,088 ms**
เว็บไซต์โหลด font ไฟล์ `.woff2` มากถึง **20+ ไฟล์** พร้อมกัน แต่ละไฟล์ใช้เวลา ~1,860–2,088 ms และมีขนาดรวมหลายร้อย KiB รวมถึง Google Translate CSS จาก `gstatic.com` อีก 1,391 ms

**วิธีแก้:**
- ลด font weight/variant ที่ไม่ได้ใช้ลง (ตอนนี้โหลด 20+ weight)
- เพิ่ม `<link rel="preconnect" href="https://translate.google.com">` (ประหยัด LCP ได้ ~300ms)
- ใช้ `font-display: swap` เพื่อไม่ให้ font blocking การ render

---

### 3. LCP Breakdown — ตัว LCP element ถูก delay นาน
LCP element คือ `<img alt="9skin">` (รูปหลักบนมือถือ) มีการแบ่ง:

| ช่วง | ระยะเวลา |
|------|---------|
| Time to first byte | 0 ms ✅ |
| Resource load delay | **820 ms** ❌ |
| Resource load duration | 30 ms ✅ |
| Element render delay | **1,050 ms** ❌ |

**วิธีแก้:** ลด render delay โดยแก้ปัญหา render-blocking CSS ก่อน และลด JavaScript blocking main thread

---

### 4. Forced Reflow — **186 ms**
JavaScript กำลัง query geometric properties (เช่น `offsetWidth`) หลังจาก style เปลี่ยน ทำให้ browser ต้อง recalculate layout ซ้ำ

**วิธีแก้:** อ่าน layout properties ทั้งหมดก่อน แล้วค่อย set style ทีหลัง (batch reads before writes)

---

### 5. Third-Party Scripts — ส่งผลกระทบสูง

| Script | ขนาด | Main Thread |
|--------|------|-------------|
| Google Tag Manager (gtm.js) | 271 KB รวม | 173 ms |
| Google Translate API | 155 KB | 117 ms |
| รวมทั้งหมด | ~440 KB | ~290 ms |

**วิธีแก้:** Defer การโหลด GTM และ Google Translate ให้โหลดหลังจาก page interactive แล้ว หรือใช้ Façade pattern

---

## 🟠 ปัญหา Diagnostics (ต้องปรับปรุง)

### 6. Reduce Unused CSS — ประหยัดได้ **35 KiB**
ไฟล์ `2241675e4dd94bbd.css` มีขนาด 36 KB แต่มี unused CSS ถึง ~36 KB (เกือบทั้งหมด!)

**วิธีแก้:** ใช้ PurgeCSS หรือ Tailwind CSS purge mode เพื่อลบ CSS ที่ไม่ได้ใช้ออก

---

### 7. Reduce Unused JavaScript — ประหยัดได้ **253 KiB**

| ไฟล์ | ขนาด | ส่วนที่ไม่ใช้ |
|------|------|------------|
| GTM (gtm.js) | 112 KB | 70.5 KB |
| gtag.js | 158 KB | 66.1 KB |
| translate.googleapis.com | 122 KB | 96.3 KB |
| 0987e5a35484a814.js (1st party) | 71 KB | 26.3 KB |

**วิธีแก้:** Code splitting, lazy loading, และ defer third-party scripts

---

### 8. Legacy JavaScript — เสียพื้นที่ **14 KiB** เปล่า
ไฟล์ `0987e5a35484a814.js` มี polyfills สำหรับ browser เก่า เช่น `Array.prototype.at`, `Array.prototype.flat`, `Object.fromEntries` ซึ่ง browser ปัจจุบันรองรับอยู่แล้ว

**วิธีแก้:** ตั้งค่า browserslist ให้ target modern browsers เท่านั้น ไม่ต้อง transpile / polyfill features ที่รองรับแล้ว

---

### 9. DOM Size ใหญ่เกินไป — **1,150 elements**
DOM ขนาดใหญ่ทำให้ style calculation และ layout reflow ช้า

**วิธีแก้:** ใช้ virtual scrolling สำหรับ list/carousel ยาวๆ, lazy render components ที่อยู่ below fold

---

### 10. Long Main Thread Tasks — พบ **6 tasks** ที่นานเกินไป

| ไฟล์ | Start Time | Duration |
|------|-----------|---------|
| 0987e5a35484a814.js | 8,160 ms | **246 ms** |
| www.9skin999.com/ | 1,005 ms | 114 ms |
| gtag/js (GTM) | 12,215 ms | 146 ms |
| gtm.js | 10,265 ms | 75 ms |
| translate.googleapis.com | 11,283 ms | 118 ms |

**วิธีแก้:** Break up long tasks ด้วย `setTimeout`, `scheduler.yield()` หรือ Web Workers

---

### 11. Minimize Main Thread Work — รวม **2.4 วินาที**

| ประเภท | เวลา |
|--------|------|
| Style & Layout | 884 ms |
| Script Evaluation | 520 ms |
| Other | 499 ms |
| Script Parsing & Compilation | 250 ms |
| Rendering | 146 ms |

---

### 12. Non-Composited Animation — Google Translate spinner
Animation `stroke-dashoffset` ของ Google Translate spinner ใช้ CSS property ที่ไม่รองรับ GPU compositing ทำให้กระตุก

**วิธีแก้:** ใช้ `transform` หรือ `opacity` แทน หรือเพิ่ม `will-change: transform` (แต่นี่เป็น code จาก Google Translate)

---

## 🔐 ปัญหาด้าน Security (Best Practices)

แม้คะแนน Best Practices จะได้ **100** แต่มีการแจ้งเตือนด้านความปลอดภัยที่ควรพิจารณา:

| ปัญหา | ความรุนแรง | รายละเอียด |
|-------|-----------|-----------|
| ไม่มี `object-src` ใน CSP | 🔴 High | เปิดโอกาสให้ inject plugin อันตราย |
| `'unsafe-inline'` ใน script-src | 🔴 High | ช่องโหว่ XSS |
| Host allowlist ใน CSP | 🔴 High | ถูก bypass ได้ง่าย |
| ไม่มี COOP header | 🔴 High | ไม่ได้ isolate window จาก cross-origin |
| ไม่มี X-Frame-Options / frame-ancestors | 🔴 High | เสี่ยง Clickjacking |
| ไม่มี Trusted Types directive | 🔴 High | ช่องโหว่ DOM-based XSS |
| HSTS ขาด `includeSubDomains` | 🟠 Medium | subdomain ไม่ได้รับการคุ้มครอง |
| HSTS ขาด `preload` | 🟠 Medium | ไม่ได้ถูก preload ใน browser list |

---

## ♿ ปัญหา Accessibility (Contrast)

มีข้อความหลายจุดที่มี contrast ratio ต่ำเกินไป ทำให้อ่านยากสำหรับผู้มีปัญหาการมองเห็น ได้แก่:

- `text-[11px]` สีทอง (`--brand-gold`) บนพื้นหลัง section #s3 — "Skin problems"
- `text-[10px]` สีทองใน section #s3 และ #s5 หลายจุด
- ข้อความในส่วนเปรียบเทียบ "醫美療程 / 傳統美容" (section #s5) — opacity 0.78 บน background อ่อน
- Buttons "醫美療程" และ "傳統美容" — font-size 11px + สีอ่อน
- ข้อความใน Footer sections

**วิธีแก้:** เพิ่ม contrast ratio ให้ผ่าน WCAG AA (≥ 4.5:1 สำหรับ normal text, ≥ 3:1 สำหรับ large text) โดยเฉพาะสีทอง `--brand-gold` บน background อ่อน

---

## ✅ สิ่งที่ทำได้ดีแล้ว

- Server response time เร็วมาก **(6 ms)** ไม่มี redirect
- ใช้ text compression แล้ว
- LCP image มี `fetchpriority="high"` แล้ว ✅
- ไม่มี lazy-load บน LCP image ✅
- Viewport meta tag ถูกต้อง
- CSS และ JS ผ่านการ minify แล้ว
- ไม่มี duplicated JavaScript
- Cache lifetime ใช้ได้ดี
- CLS = 0 (ไม่มีการกระโดดของ layout) ✅
- SEO 100 คะแนน ✅

---

## 🎯 แผนการแก้ไขตามความสำคัญ

**Priority 1 — ผลกระทบสูงสุด (ทำก่อน)**
1. แก้ Render-blocking CSS — ใช้ critical CSS inline + defer ส่วนที่เหลือ
2. ลดจำนวน font variants (ตอนนี้โหลด 20+ ไฟล์ รวม ~1 MB)
3. Defer/lazy-load Google Translate และ GTM

**Priority 2 — ปานกลาง**
4. PurgeCSS — ลบ unused CSS 35 KB ออก
5. อัปเดต Next.js config ให้ไม่ส่ง legacy polyfills ไปยัง modern browsers
6. เพิ่ม `preconnect` สำหรับ translate.google.com

**Priority 3 — ความปลอดภัย**
7. เพิ่ม Security Headers: CSP, COOP, X-Frame-Options, HSTS ที่สมบูรณ์
8. แก้ contrast ของข้อความสีทองและข้อความขนาดเล็ก