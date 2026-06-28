# Vercel Deployment Checklist

## Before deploy

- [ ] `index.html` is in the project root.
- [ ] `api/companion.js` exists.
- [ ] `package.json` exists.
- [ ] `vercel.json` exists.
- [ ] `.env.example` exists, but no real API key is committed.

## Vercel settings

- [ ] Import the GitHub repo.
- [ ] Add `OPENAI_API_KEY` in Project Settings → Environment Variables.
- [ ] Optional: add `OPENAI_MODEL`.
- [ ] Deploy.

## After deploy

- [ ] Open the site.
- [ ] Complete the intake.
- [ ] Click **Generate Personalized Course**.
- [ ] Confirm the AI returns an intake evaluation and 8-class curriculum.
- [ ] Start Session 1.
- [ ] Confirm the AI guides each step.
- [ ] Submit feedback.
- [ ] Export trial data.

## If it does not work

- Check Vercel Function logs.
- Confirm `OPENAI_API_KEY` is set for the correct environment.
- Redeploy after adding environment variables.
- Confirm the frontend endpoint is `/api/companion`.
