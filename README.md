# Swasti · AI/ML Engineer Portfolio

[![CI](https://github.com/swayamDev/swasti/actions/workflows/ci.yml/badge.svg)](https://github.com/swayamDev/swasti/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-8DFF69.svg)](LICENSE)

Personal portfolio of Swasti Priyadarshi Swain, an AI/ML Engineer and Data Scientist based in Bhubaneswar, Odisha. A single-page site built with Next.js, focused on speed, accessibility and clean design.

## Features

- Sections for About, Skills, Projects, Services, Testimonials and Contact
- Category filters and swipeable carousels for projects and testimonials
- Working contact form powered by [Web3Forms](https://web3forms.com), with spam protection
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
| Email     | Web3Forms                                     |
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

| Variable                          | Needed for | Purpose                                                      |
| --------------------------------- | ---------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`            | Production | Public site URL for canonical links, sharing and the sitemap |
| `WEB3FORMS_ACCESS_KEY`            | Contact    | Public form key tied to the receiving inbox                  |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Optional   | Google Search Console verification token                     |

### Web3Forms setup

1. Create a free form at [Web3Forms](https://web3forms.com/) and verify the email address that should receive messages.
2. Set `WEB3FORMS_ACCESS_KEY` in `.env.local` and restart the development server. Keep real keys and local environment files out of Git.
3. Add the same variable under **Project Settings > Environment Variables** in Vercel for **Production**, then redeploy. Add it to **Preview** if preview deployments should send messages. Leave `CONTACT_DRY_RUN` unset on deployments that should deliver email.
4. Submit one test from the deployed `*.vercel.app` URL. Check for a success response, confirm the message in the inbox, and verify that Reply addresses the visitor.

The server action validates and sanitizes the site's submissions and applies a honeypot and per-instance rate limit. The browser sends approved submissions directly to Web3Forms using its public form key. Web3Forms applies its own spam filtering to direct requests and allows 250 submissions per month on the [free plan](https://web3forms.com/pricing). Web3Forms supports [Vercel](https://web3forms.com/platforms/vercel-contact-form) and may [block some hosting subdomains](https://docs.web3forms.com/getting-started/troubleshooting), so verify the exact production URL. Visitors with JavaScript disabled can use the direct email link.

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
