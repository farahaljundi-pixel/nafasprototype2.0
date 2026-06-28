# Fastest Vercel Deploy Path

1. Download and unzip `nafas-ai-vercel-deploy.zip`.
2. Create a new GitHub repo.
3. Drag the unzipped files into the repo and commit.
4. Open Vercel.
5. Click **Add New → Project**.
6. Import the GitHub repo.
7. In **Environment Variables**, add:

```text
OPENAI_API_KEY=your_real_key_here
OPENAI_MODEL=gpt-4.1-mini
```

8. Click **Deploy**.
9. Test the site.

The frontend calls:

```text
/api/companion
```

The backend file is:

```text
api/companion.js
```
