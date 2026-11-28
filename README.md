<div align="center">

# ⚡ Swasti — AI/ML Engineer Portfolio

### _Turning Data Into Intelligent Systems_

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

**[🌐 Live Demo](https://swasti.dev)** · **[📄 Resume](/public/resume.pdf)** · **[📬 Contact](mailto:swasti@yourdomain.com)**

</div>

---

## 🧠 About

Personal portfolio of **Swasti Priyadarshi Swain**, an AI/ML Engineer & Data Scientist based in Bhubaneswar, Odisha. Built with Next.js 16, focused on performance and clean design — no animation frameworks, no heavy libraries.

---

## 🛠️ Tech Stack

| Layer      | Technology                 |
| ---------- | -------------------------- |
| Framework  | Next.js 16 (App Router)    |
| Language   | TypeScript 5 (strict mode) |
| Styling    | Tailwind CSS 4             |
| Icons      | react-icons 5              |
| Deployment | Vercel                     |

---

## ✨ Features

- Dark aesthetic with `#8DFF69` accent
- Scroll-triggered animations via IntersectionObserver
- Fully responsive (mobile → 4K)
- Hero, About, Skills, Projects, Services, Testimonials, Contact sections
- Category-filtered, swipeable project and testimonial carousels
- Working contact form (Resend) with spam protection and no-JS fallback
- SEO: Open Graph image, JSON-LD, sitemap, robots, web manifest
- Accessibility: WCAG 2.2 AA (axe-tested), keyboard navigation, reduced motion
- Security headers including a Content-Security-Policy
- Centralized data layer — update content without touching components

---

## 📁 Folder Structure

```
swasti/
├── app/
│   ├── actions/contact.ts   # Contact form Server Action (Resend)
│   ├── layout.tsx           # Metadata, fonts, analytics
│   ├── page.tsx
│   ├── not-found.tsx        # 404 page
│   ├── manifest.ts · robots.ts · sitemap.ts · opengraph-image.tsx
│   ├── favicon.ico · icon0.svg · icon1.png · apple-icon.png
│   └── globals.css
├── components/
│   ├── sections/            # Hero, About, Skills, Projects, Services, Testimonials, Contact
│   ├── layout/              # Header, Footer
│   ├── ui/                  # ProjectCard, ContactForm, CarouselControls
│   ├── animations/          # FadeIn
│   ├── backgrounds/         # RadialGradientBackground
│   └── seo/                 # JsonLd
├── data/                    # projects, skills, services, testimonials
├── hooks/                   # useScrollSpy, useCarousel
├── utils/                   # constants, validation, rate limiting
├── tests/
│   ├── unit/                # Vitest + Testing Library
│   └── e2e/                 # Playwright
└── public/                  # hero.webp, resume.pdf, projects/, testimonials/
```

---

## 🚀 Getting Started

**Prerequisites:** Node.js `>=20.9`, npm `>=10`

```bash
git clone https://github.com/swayamDev/swasti.git
cd swasti
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**To update content**, edit these two locations only:

```bash
utils/constants.ts   # Personal info, email, social links
data/*.ts            # Projects, skills, services, testimonials
```

| Script                            | Description                                                   |
| --------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                     | Development server                                            |
| `npm run build`                   | Production build                                              |
| `npm run lint`                    | ESLint (zero warnings allowed)                                |
| `npm run typecheck`               | TypeScript check                                              |
| `npm run format` / `format:check` | Prettier write / check                                        |
| `npm test`                        | Unit & component tests (Vitest)                               |
| `npm run test:coverage`           | Unit tests with coverage report                               |
| `npm run test:e2e`                | Playwright E2E, responsive, a11y and SEO tests                |
| `npm run test:e2e:chromium`       | Same, desktop + mobile Chromium only (faster)                 |
| `npm run test:visual`             | Visual regression snapshots (`--update-snapshots` to refresh) |
| `npm run test:lighthouse`         | Lighthouse CI, mobile (fails below budget)                    |
| `npm run test:lighthouse:desktop` | Lighthouse CI, desktop                                        |
| `npm run test:all`                | Everything above, in order                                    |

---

## 🧪 Testing

```bash
npm run playwright:install   # once: download Playwright browsers
npm test                     # unit + component tests
npm run build                # E2E and Lighthouse run against the production build
npm run test:e2e
npm run test:lighthouse
```

- **Unit / component** (`tests/unit`, Vitest + Testing Library): form validation, hooks (`useScrollSpy`, `useCarousel`), every section, SEO metadata, manifest, robots, sitemap, JSON-LD and data integrity (images exist, unique ids).
- **E2E** (`tests/e2e`, Playwright on Chromium, Firefox, WebKit, Pixel 7, iPhone 14, iPad): navigation, mobile menu, contact form, carousels, no-JS rendering, 404.
- **Responsive**: 320 → 2560 px viewports, checking horizontal overflow, header layout, minimum font size, 24 px tap targets and image loading.
- **Accessibility**: axe-core WCAG 2.2 AA scans, accessible names, reduced motion.
- **SEO**: title/description lengths, canonical, Open Graph/Twitter, icons, manifest, robots.txt, sitemap.xml, JSON-LD, security headers.
- **Lighthouse CI** (`lighthouserc.json`): performance ≥ 90, accessibility/best-practices/SEO = 100, LCP ≤ 2.5 s, CLS ≤ 0.1.

CI (`.github/workflows/ci.yml`) runs all of it on every push and pull request.

---

## 🔐 Environment Variables

Copy `.env.example` to `.env.local` for local development and set the same variables on your host:

| Variable                          | Required   | Purpose                                                                          |
| --------------------------------- | ---------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`            | Production | Canonical URL, Open Graph, sitemap, robots (falls back to the Vercel URL)        |
| `RESEND_API_KEY`                  | Yes        | Sends contact form messages ([resend.com/api-keys](https://resend.com/api-keys)) |
| `CONTACT_TO_EMAIL`                | No         | Inbox for messages (defaults to `PERSONAL_INFO.email`)                           |
| `CONTACT_FROM_EMAIL`              | Production | Sender on a domain verified in Resend, e.g. `Portfolio <contact@yourdomain.com>` |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | No         | Google Search Console verification token                                         |
| `CONTACT_DRY_RUN`                 | No         | `1` validates the form without sending (used by E2E tests and Lighthouse)        |

### Contact form

The form posts to a Server Action ([app/actions/contact.ts](app/actions/contact.ts)) that re-validates input, drops bot submissions caught by a hidden honeypot field, rate-limits each IP to 5 messages per 10 minutes, and sends the message through [Resend](https://resend.com) with **Reply-To** set to the visitor. It works without JavaScript too.

Until you verify a domain in Resend, the default sender `onboarding@resend.dev` can only deliver to the email address on your Resend account. The rate limit is held in memory per server instance; use a shared store such as Upstash Redis if you need a strict global limit.

### Analytics

[Vercel Analytics](https://vercel.com/docs/analytics) and [Speed Insights](https://vercel.com/docs/speed-insights) load only on Vercel deployments. Enable both in the Vercel project dashboard.

Never commit `.env.local`.

---

## 📦 Deployment

```bash
npm i -g vercel
vercel --prod
```

**Pre-deployment checklist:**

- [ ] Update email and social links in `utils/constants.ts`
- [ ] Replace placeholder images in `public/`
- [ ] Add `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (verified domain) and `CONTACT_TO_EMAIL` on the host
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the production domain (also as a GitHub repository variable for CI)
- [ ] Enable Analytics and Speed Insights in the Vercel dashboard
- [ ] Optional: set `NEXT_PUBLIC_GOOGLE_VERIFICATION` and submit `/sitemap.xml` in Search Console
- [x] `robots.txt`, `sitemap.xml`, web manifest and Open Graph image are generated from `app/`
- [ ] Run `npm run test:all`

---

## 👤 Author

<div align="center">

**Swayam Swarup Panda** — Frontend Engineer · Bhubaneswar, Odisha, India

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/swayam-webdev/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/swayamDev)
[![Portfolio](https://img.shields.io/badge/Portfolio-8DFF69?style=for-the-badge&logo=vercel&logoColor=black)](https://swayam.io)

</div>

---

<div align="center">

MIT License · _Built with precision and `#8DFF69`_

</div>
