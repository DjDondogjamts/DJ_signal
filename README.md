# v12 Live Signals - Vercel Deployment

## IMPORTANT: How to Upload to GitHub

When you extract the zip file, you get a folder called `v12-live-signals-v4/`.

### CORRECT way:
1. Extract the zip
2. Open the `v12-live-signals-v4` folder
3. Select ALL files inside (app/, lib/, prisma/, package.json, etc.)
4. Upload THESE files to GitHub root

### WRONG way:
- Do NOT upload the `v12-live-signals-v4` folder itself
- Do NOT create a subfolder and put files inside

## Required File Structure on GitHub

Your GitHub repo MUST look like this:
```
your-repo/
├── app/              ← MUST be at ROOT
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
├── lib/
├── prisma/
├── package.json
├── next.config.js
└── ...
```

NOT like this:
```
your-repo/
├── v12-live-signals-v4/   ← WRONG! Don't do this
│   ├── app/
│   ├── lib/
│   └── ...
```

## Vercel Deployment

1. Push files to GitHub (correct structure above)
2. Go to vercel.com → Add New Project
3. Import your GitHub repo
4. Vercel auto-detects Next.js
5. Deploy

## Verify Before Deploying

Check that these files exist at ROOT level:
- `app/page.tsx`
- `app/layout.tsx`
- `package.json`
- `next.config.js`

If `app/` is inside another folder, Vercel will fail with:
"Couldn't find any pages or app directory"
