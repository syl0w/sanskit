# Deployment Guide

## Option 1: GitHub Pages (Recommended - Easiest & Free)

### Steps:

1. **Create a GitHub repository:**
   - Go to https://github.com/new
   - Name it `sanskit` (or any name you like)
   - Make it **public** (required for free GitHub Pages)
   - Don't initialize with README (we already have one)

2. **Push your code:**
   ```bash
   cd /Users/ethan/Projects/Sanskit
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/sanskit.git
   git push -u origin main
   ```

3. **Enable GitHub Pages:**
   - Go to your repository on GitHub
   - Click **Settings** → **Pages**
   - Under "Source", select **main** branch and **/ (root)** folder
   - Click **Save**
   - Wait 1-2 minutes, then visit: `https://YOUR_USERNAME.github.io/sanskit/`

**That's it!** Your game will be live at that URL.

---

## Option 2: Netlify (Also Free & Very Easy)

1. Go to https://www.netlify.com
2. Sign up (free)
3. Drag and drop your `/Users/ethan/Projects/Sanskit` folder onto Netlify
4. Your site will be live in seconds with a random URL like `sanskit-123.netlify.app`
5. You can customize the domain name in settings

---

## Option 3: Google Sites (If You Really Want To)

**Note:** Google Sites doesn't directly host JavaScript apps well. You'll need to:

1. **First, host your files elsewhere** (use GitHub Pages or Netlify above)
2. **Then embed in Google Sites:**
   - Create a new Google Site
   - Insert → Embed
   - Paste your GitHub Pages/Netlify URL
   - Adjust the iframe size

**However**, this is not recommended because:
- Limited functionality
- May not work properly
- Better to just use GitHub Pages directly

---

## Quick Test URLs

Once deployed, share these URLs with your students:
- GitHub Pages: `https://YOUR_USERNAME.github.io/sanskit/`
- Netlify: `https://YOUR_SITE.netlify.app/`

Both are free, fast, and work perfectly for this type of application!
