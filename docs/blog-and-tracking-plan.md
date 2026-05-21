# แผนงาน: Conversion Tracking (#5) + ระบบ Blog/Article (#6)

> **สถานะ:** Part A (#5) ทำเสร็จแล้ว ✅ · Part B (#6 blog) ยังเป็นแผน รอ implement
> **อัปเดต:** 2026-05-21

---

## สรุปงานทั้ง 6 ข้อจากบรีฟ

| # | งาน | สถานะ |
|---|-----|--------|
| 1 | Google Search Console | ✅ เสร็จ — verify แบบ domain property (`sc-domain:9skin999.com`) ผ่าน DNS, มีข้อมูล search เข้ามาแล้ว ไม่ต้องแก้โค้ด |
| 2 | Google Analytics | ✅ เสร็จ — GA4 `G-6FL7Q6B68M` ใน `app/components/Analytics.tsx` |
| 3 / 4 | Meta Pixel + ฝัง code | ✅ เสร็จ — Pixel `2062313540985989` (โหลดแบบ deferred) + `<noscript>` fallback ใน `layout.tsx` |
| 5 | Event "Purchase" ปุ่ม Book Now | ✅ เสร็จ — ดู Part A (ยิง `Purchase` + `{value, currency}` ครบ 3 ปุ่ม, build/lint ผ่าน) |
| 6 | หน้า Blog + ระบบเขียนบทความ | ⬜ ตามแผน Part B (ยังไม่ implement) |

**ทำไม blog ดีต่อ SEO:** ปัจจุบันเว็บเป็น landing page หน้าเดียว (1 URL) ติดอันดับได้จำกัด — blog เพิ่มหลาย URL เล็งคีย์เวิร์ด long-tail, เก็บ traffic ต้นทาง (informational), สร้าง topical authority, และส่งสัญญาณ fresh content แผนนี้ใส่ SEO ต่อบทความครบ (meta, canonical, OG, JSON-LD `BlogPosting`, dynamic sitemap)

---

## Part A — #5: ปุ่ม "Book Now" → Purchase event ✅ (เสร็จแล้ว)

### แนวคิด
Meta Pixel โหลดแบบ lazy (idle/interaction แรก) ใน `app/components/Analytics.tsx` ผ่าน `inject()` ที่เป็น module-private — การคลิก CTA อาจเป็น interaction แรก ทำให้ `window.fbq` ยังไม่มี จึงต้องสั่งโหลด analytics ให้แน่ใจก่อนยิง (`fbq` มี queue ในตัว ยิงก่อน `fbevents.js` โหลดได้ปลอดภัย)

### สิ่งที่ทำแล้ว
1. **`app/components/Analytics.tsx`** — export `ensureAnalytics()` ที่เรียก `inject()` เดิม (idempotent ด้วย guard `injected`) ไม่เปลี่ยนพฤติกรรม deferred
2. **`lib/track.ts`** (ใหม่, client util) — `trackBookNow(location: string)`:
   - เรียก `ensureAnalytics()`
   - `window.fbq?.("track", "Purchase", { value: 0.0, currency: "USD" })` — ใส่ `value`/`currency` ตามที่ทีม FB ads (阿凱) ขอ
   - `window.dataLayer.push({ event: "book_now_click", cta_location: location })` (ให้ GTM/GA4 map conversion + แยกได้ว่ามาจากปุ่มไหน)
   - type ของ `fbq`/`dataLayer` ประกาศ global ใน `Analytics.tsx` (โปรเจกต์ lint `no-explicit-any` เป็น **error**)
3. ใส่ `onClick={() => trackBookNow("...")}` (ไม่ `preventDefault` — event ส่งผ่าน beacon/queue ก่อน navigate) ที่ปุ่ม LINE **ครบทั้ง 3 จุด**:
   - `app/_landing/components/SectionNav.tsx` — floating FAB "我要預約" → `"fab"` (เพิ่ม prop `onClick` ใน `FabItem`)
   - `app/_landing/components/Section10Results.tsx` — ปุ่ม "LINE 立即預約 · Book Now" → `"section10"`
   - `app/_landing/components/Footer.tsx` — ไอคอน LINE (เพิ่ม `"use client"`) → `"footer"`

ยืนยันแล้ว: `npm run build` (Node 22) + `eslint` ผ่าน ไม่มี error ใหม่

### วิธีตรวจหลัง deploy (DevTools)
- **Network tab** → filter `tr/?` → กดปุ่ม Book Now → เห็น request `www.facebook.com/tr/?id=2062313540985989&ev=Purchase&cd[value]=0.00&cd[currency]=USD`
- **Console** → `window.dataLayer` เห็น `{event:"book_now_click", cta_location:...}`
- หรือใช้ extension **Meta Pixel Helper** / **Events Manager → Test Events**
- หมายเหตุ: pixel deferred → ต้อง scroll/คลิกก่อน `window.fbq` ถึงจะมี; Meta auto-check อาจขึ้นเตือนชั่วคราว ให้ยืนยันด้วย Test Events

### ฝั่ง Meta ที่ต้องทำเพิ่ม (นอกโค้ด เพื่อใช้ยิงแอด)
- Verify domain `9skin999.com` ใน Business Manager
- เพิ่ม `Purchase` ใน Aggregated Event Measurement (สำหรับผู้ใช้ iOS)
- เลือก `Purchase` เป็น optimization event ตอนสร้างแคมเปญ
- (option) ตั้ง Conversions API กัน event หายจาก ad blocker / iOS

---

## Part B — #6: ระบบ Blog / Article

### B1. Data model (Supabase) — table `articles` ใหม่
Migration (apply ผ่าน Supabase MCP `apply_migration` หรือไฟล์ `supabase/migrations/*.sql`):

```
articles(
  id uuid pk default gen_random_uuid(),
  slug text unique not null,
  status text not null default 'draft',         -- 'draft' | 'published'
  title text not null,
  excerpt text default '',
  cover_image text default '',                   -- storage path หรือ /public path (resolve ผ่าน img())
  body_html text default '',                     -- HTML ที่ sanitize แล้วจาก Tiptap
  category text default '',
  tags text[] default '{}',
  seo_title text default '',
  seo_description text default '',
  og_image text default '',
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  updated_by uuid
)
```
- **RLS:** public `select` เฉพาะ `status = 'published'`; full access ให้ user ใน table `admins` (เลียนแบบที่ `sections` ทำ); service-role client (`lib/supabase/admin.ts`) สำหรับ upload
- **Categories:** `category` เป็น text field จาก list ใน code (`lib/blog/constants.ts`); `tags` เป็น `text[]`
- **รูป:** ใช้ bucket `content` เดิม path `articles/{id}/{uuid}.{ext}`

### B2. Content layer (ใหม่ `lib/blog/`)
- `lib/blog/types.ts` — `Article`, `ArticleListItem`, `ArticleStatus`, category list
- `lib/blog/schema.ts` — Zod schema (เลียนแบบ `lib/content/schema.ts`)
- `lib/blog/get.ts` — server reads (ใช้ `createClient` จาก `lib/supabase/server.ts`):
  - `getPublishedArticles({ tag?, category? })`, `getArticleBySlug(slug)`, `getPublishedSlugs()`
  - `getArticlesAdmin()`, `getArticleById(id)` (admin)

### B3. Public routes (ไม่กระทบ perf — static/ISR, render HTML ที่ sanitize แล้ว)
- `app/blog/layout.tsx` — header ของ blog (brand + ลิงก์กลับเว็บหลัก) ใช้ brand tokens เดิม
- `app/blog/page.tsx` — list บทความ published + filter `?tag=` / `?category=`; การ์ด (cover ผ่าน `next/image`, title, excerpt, วันที่, tags); ISR
- `app/blog/[slug]/page.tsx`:
  - `generateStaticParams()` จาก `getPublishedSlugs()`
  - `generateMetadata()` — `seo_title`/`seo_description`, `alternates.canonical`, OpenGraph (`og_image`, `article:published_time`), Twitter card
  - JSON-LD `BlogPosting`
  - render `body_html` ใน wrapper typographic

### B4. Admin blog module (แยกจาก `/admin/[section]`)
`middleware.ts` คุ้ม `/admin/:path*` อยู่แล้ว → route blog admin ถูก auth-gate อัตโนมัติ

- `app/admin/page.tsx` — เพิ่ม nav/section ลิงก์ไป **Blog** dashboard (แยก "Content sections" กับ "Blog" เป็นคนละหมวด)
- `app/admin/blog/page.tsx` — blog dashboard: list บทความ (status badge, updated), ปุ่ม "New article", ลิงก์แก้
- `app/admin/blog/new/page.tsx` + `app/admin/blog/[id]/page.tsx` — หน้า editor host client `ArticleEditor`
- `app/admin/blog/components/ArticleEditor.tsx` (client) — fields: title, slug (auto จาก title แก้ได้), cover (upload เดิม), excerpt, category (select), tags (chips), **body (Tiptap WYSIWYG)**, SEO; autosave + Publish/Unpublish/Delete; **Tiptap dynamic import** → ไม่ส่งไปหน้า public
- `app/admin/blog/actions.ts` (`"use server"`) — `createArticle`, `updateArticle`, `publishArticle`, `unpublishArticle`, `deleteArticle`, `uploadArticleImage`; ทุกตัวผ่าน `requireAdmin()` (export จาก `app/admin/actions.ts` หรือแยกไป `lib/auth.ts`), validate ด้วย Zod, **sanitize `body_html` ฝั่ง server** (เช่น `isomorphic-dompurify`) ก่อนเก็บ; ตอน publish: `status='published'`, `published_at`, แล้ว `revalidatePath('/blog')` + `revalidatePath('/blog/[slug]','page')` + `revalidatePath('/sitemap.xml')`

### B5. Sitemap (เปลี่ยนเป็น dynamic)
- `app/sitemap.xml/route.ts` — คง URL หน้าแรก + image entries เดิม; เพิ่ม query `getPublishedSlugs()` แล้วต่อ `<url>` ของ `/blog` และแต่ละ `/blog/{slug}` (lastmod = `updated_at`/`published_at`); เปลี่ยน `GET` เป็น `async`

### B6. Dependencies (กระทบเฉพาะ admin)
- `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link`
- `isomorphic-dompurify` (sanitize ตอน save + กันซ้ำตอน render)
- ทั้งหมด dynamic import ใน `/admin/blog` → **bundle หน้า public และคะแนน PageSpeed ไม่กระทบ**

---

## ไฟล์ที่เกี่ยวข้อง

**แก้:** `app/components/Analytics.tsx`, `app/_landing/components/SectionNav.tsx`, `app/_landing/components/Section10Results.tsx`, `app/_landing/components/Footer.tsx`, `app/admin/page.tsx`, `app/admin/actions.ts` (export `requireAdmin`), `app/sitemap.xml/route.ts`, `package.json`

**สร้าง:** `lib/track.ts`; `lib/blog/{types,schema,get,constants}.ts`; `app/blog/{layout,page}.tsx`, `app/blog/[slug]/page.tsx`; `app/admin/blog/page.tsx`, `app/admin/blog/new/page.tsx`, `app/admin/blog/[id]/page.tsx`, `app/admin/blog/actions.ts`, `app/admin/blog/components/ArticleEditor.tsx`; Supabase migration สำหรับ `articles` + RLS

**Reuse:** `requireAdmin()` / server-action pattern (`app/admin/actions.ts`), `createClient`/`createAdminClient` (`lib/supabase/`), `img()` (`lib/img.ts`), bucket `content`, flow draft/publish + `revalidatePath`, metadata/OG (`app/layout.tsx`)

---

## วิธีตรวจ (เมื่อ implement แล้ว)

1. **Build:** `nvm use 22 && npm run build` ผ่าน (ต้อง Node ≥20), ไม่มี lint error ใหม่
2. **#5 event:** คลิกปุ่ม Book Now แต่ละจุด → ดู DevTools ว่ามี `dataLayer` push `book_now_click` และ `fbq('track','Purchase')` (Meta Pixel Helper / GA4 Realtime); ยืนยันว่าลิงก์ LINE ยังเปิดได้
3. **#6 blog:**
   - apply migration; ทดสอบ RLS (anon อ่านได้เฉพาะ published)
   - `/admin/blog`: สร้าง → autosave draft → publish บทความ (title, cover, body, category, tags, SEO)
   - public: `/blog` แสดง + filter ได้; `/blog/[slug]` render body + `<title>`/canonical/OG/JSON-LD `BlogPosting` ถูกต้อง (ดู view source)
   - `GET /sitemap.xml` มี `/blog` และ URL บทความ
   - re-run PageSpeed ที่ `/` และ `/blog` ยืนยันว่า deps ของ editor ไม่หลุดไป bundle หน้า public
