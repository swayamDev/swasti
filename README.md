# Swasti · AI/ML Engineer Portfolio

[![CI](https://github.com/swayamDev/swasti/actions/workflows/ci.yml/badge.svg)](https://github.com/swayamDev/swasti/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-8DFF69.svg)](LICENSE)

Personal portfolio of Swasti Priyadarshi Swain, an AI/ML Engineer and Data Scientist based in Bhubaneswar, Odisha. A single-page site built with Next.js, focused on speed, accessibility and clean design.

> Not deployed yet. A live link will be added here after launch.

## Features

- Sections for About, Skills, Projects, Services, Testimonials and Contact
- Category filters and swipeable carousels for projects and testimonials
- Working contact form powered by [Resend](https://resend.com), with spam protection
- Fully responsive, from 320 px phones to 2560 px screens
- SEO ready: Open Graph image, structured data, sitemap, robots.txt and web manifest
- Accessible to WCAG 2.2 AA, with keyboard navigation and reduced motion support
- Lighthouse scores of 99 to 100 on mobile and desktop
- All content lives in a few data files, so updates never touch components

## Tech stack

| Area      | Tools                                         |
| --------- | --------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19             |
| Language  | TypeScript 6 (strict)                         |
| Styling   | Tailwind CSS 4                                |
| Email     | Resend                                        |
| Testing   | Vitest, Testing Library, Playwright, axe-core |
| Quality   | ESLint, Prettier, Lighthouse CI               |
| Hosting   | Vercel, with Analytics and Speed Insights     |

## Getting started

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/swayamDev/swasti.git
cd swasti
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Updating content

| What                                       | Where                |
| ------------------------------------------ | -------------------- |
| Name, title, email, location, social links | `utils/constants.ts` |
| Projects, skills, services, testimonials   | `data/*.ts`          |
| Photos and resume                          | `public/`            |

## Environment variables

Set these in `.env.local` for development and in your hosting provider for production.

| Variable                          | Needed for | Purpose                                                           |
| --------------------------------- | ---------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`            | Production | Public site URL for canonical links, sharing and the sitemap      |
| `RESEND_API_KEY`                  | Contact    | Resend API key                                                    |
| `CONTACT_FROM_EMAIL`              | Contact    | Sender address on a domain verified in Resend                     |
| `CONTACT_TO_EMAIL`                | Contact    | Inbox that receives messages (defaults to the email in constants) |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Optional   | Google Search Console verification token                          |

Until a domain is verified in Resend, messages can only be delivered to the email address on your Resend account.

## Scripts

| Command                   | Description                                |
| ------------------------- | ------------------------------------------ |
| `npm run dev`             | Start the development server               |
| `npm run build`           | Create a production build                  |
| `npm run lint`            | Lint the code                              |
| `npm test`                | Run unit and component tests               |
| `npm run test:e2e`        | Run browser tests (build first)            |
| `npm run test:lighthouse` | Check Lighthouse scores against the budget |
| `npm run test:all`        | Run every check in order                   |

Run `npm run playwright:install` once before the first browser test run. GitHub Actions runs all checks on every push and pull request.

## Contributing

`main` is protected: every change goes through a pull request, and all CI checks must pass before it can be merged.

If a pull request changes the design on purpose, the visual regression check will fail until the reference screenshots are refreshed. Go to **Actions → Update visual baselines → Run workflow**, choose the pull request branch, and the workflow commits new screenshots and re-runs CI.

## Deployment checklist

- [ ] Replace the placeholder content, photos and resume
- [ ] Add the environment variables above on Vercel
- [ ] Add `NEXT_PUBLIC_SITE_URL` as a GitHub repository variable
- [ ] Turn on Analytics and Speed Insights in the Vercel dashboard
- [ ] Submit `/sitemap.xml` in Google Search Console

## Project structure

```
app/          Pages, metadata, SEO routes and the contact form action
components/   Page sections, layout and UI components
data/         Projects, skills, services and testimonials
hooks/        Scroll spy and carousel logic
utils/        Site settings, validation and rate limiting
tests/        Unit tests (Vitest) and browser tests (Playwright)
public/       Images and resume
```

## Author

Built by **Swayam Swarup Panda**

[Website](https://swayam.space) · [GitHub](https://github.com/swayamDev) · [LinkedIn](https://www.linkedin.com/in/swayamdev)

## License

[MIT](LICENSE)
