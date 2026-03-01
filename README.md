# Bangalore Growth Potential · X Score

A tool to explore and rank Bangalore's 53 residential areas by customizable growth potential.

---

## How to deploy (first time, ~15 mins)

### Step 1 — Install Node.js
Go to https://nodejs.org and download the **LTS** version. Install it. Done.

### Step 2 — Install the project dependencies
Open **Terminal** (Mac) or **Command Prompt** (Windows).
Navigate to this folder:
```
cd path/to/bangalore-x
```
Then run:
```
npm install
```
This downloads React and Vite. Takes ~1 minute.

### Step 3 — Test it locally
```
npm run dev
```
Open http://localhost:5173 in your browser. You should see the app.

### Step 4 — Create a GitHub account
Go to https://github.com and sign up for a free account.

### Step 5 — Install GitHub Desktop
Go to https://desktop.github.com and download it. Sign in with your GitHub account.

### Step 6 — Publish to GitHub
1. Open GitHub Desktop
2. Click **File → Add local repository**
3. Choose this `bangalore-x` folder
4. Click **"create a repository"** if prompted
5. Click **Publish repository** (top bar)
6. Make sure "Keep this code private" is UNCHECKED if you want Vercel to deploy it free
7. Click **Publish Repository**

Your code is now on GitHub!

### Step 7 — Deploy on Vercel
1. Go to https://vercel.com and sign up with your GitHub account
2. Click **Add New → Project**
3. Find `bangalore-x` in the list and click **Import**
4. Leave all settings as default
5. Click **Deploy**

In ~60 seconds you'll get a live URL like:
`https://bangalore-x-yourname.vercel.app`

---

## Updating the app in the future

Whenever you change something in the code:
1. Open GitHub Desktop
2. Write a short message like "updated weights"
3. Click **Commit to main**
4. Click **Push origin**

Vercel automatically redeploys within 30 seconds. Your live URL stays the same.

---

## Local development

```bash
npm run dev      # start local server at localhost:5173
npm run build    # build for production (vercel does this automatically)
```
