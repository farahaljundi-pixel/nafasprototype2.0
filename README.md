# Nafas AI Companion — Vercel Deploy Version

This is the Vercel-ready version of the Nafas AI proof-of-concept prototype.

## What this prototype proves

- Whether students are willing to complete an AI-guided intake.
- Whether they trust an AI Companion to evaluate their needs.
- Whether the Companion can generate a useful 8-class personalized course.
- Whether the Companion can guide Session 1 step-by-step.
- Whether facilitators would contribute teachings, practices, research, and content when attribution and boundaries are clear.

## What is included

- `index.html` — interactive student-facing frontend.
- `api/companion.js` — Vercel Serverless Function connected to the OpenAI Responses API.
- `vercel.json` — Vercel configuration.
- `package.json` — local dev dependency for Vercel.
- `.env.example` — required environment variables.
- `STUDENT_TEST_SCRIPT.md` — message and questions for student testing.
- `BROTHER_HANDOFF_MESSAGE.md` — message to send your brother/developer partner.

## What is intentionally excluded

- Retreats.
- Blog.
- Full video library upload.
- Marketplace.
- Paid membership.
- Full 7 chakra liberation course as the main product.
- Facilitator dashboard.
- Real database.

This is intentionally a prototype, not the full Nafas platform.

## Deploy on Vercel

1. Unzip this folder.
2. Upload it to a GitHub repo.
3. Go to Vercel and import the repo.
4. Add these Environment Variables in Vercel Project Settings:
   - `OPENAI_API_KEY`
   - optional: `OPENAI_MODEL`
5. Deploy.
6. Open the deployed URL.
7. Complete an intake and click Generate Personalized Course.

## Local test

```bash
npm install
cp .env.example .env.local
# paste your real OPENAI_API_KEY into .env.local
npm run dev
```

Then open the local Vercel URL and test.

## Important safety boundary

The Nafas Companion is not a therapist, doctor, or crisis support tool. It should not diagnose, treat, prescribe, or replace a human facilitator. It supports educational reflection, gentle practice guidance, and proof-of-concept learning.
