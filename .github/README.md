# GitHub Actions CI/CD Setup

## Quick Start

### 1. Push to GitHub
```bash
git add .
git commit -m "Add CI/CD pipeline"
git push origin main
```

### 2. Configure Secrets
Go to: **Settings → Secrets and variables → Actions → New repository secret**

Add these secrets:
```
DATABASE_URL=postgresql://user:pass@host:5432/db
REDIS_PASSWORD=your-redis-password
JWT_SECRET=your-jwt-secret-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-32-chars
MIDTRANS_SERVER_KEY=your-midtrans-server-key
MIDTRANS_CLIENT_KEY=your-midtrans-client-key
```

### 3. Enable GitHub Actions
1. Go to **Settings → Actions → General**
2. Select "Allow all actions and reusable workflows"
3. Click "Save"

### 4. Create Environments
1. Go to **Settings → Environments**
2. Click "New environment"
3. Create `staging` environment
4. Create `production` environment
5. For production, add:
   - ✅ Required reviewers (select team members)
   - ✅ Wait timer: 5 minutes (optional)

### 5. Trigger Pipeline
```bash
# Push to develop (deploys to staging)
git checkout develop
git push origin develop

# Push to main (deploys to production)
git checkout main
git merge develop
git push origin main
```

---

## Pipeline Status

View pipeline status:
- Go to **Actions** tab in GitHub
- See all workflow runs
- Click on run to see details

Add status badge to README:
```markdown
![CI/CD](https://github.com/USERNAME/REPO/workflows/CI%2FCD%20Pipeline/badge.svg)
```

---

## What Gets Tested

### Automated Tests (15):
✅ Password validation (5 tests)
✅ Token validation (3 tests)  
✅ Max length validation (3 tests)
✅ Security headers (1 test)
✅ Request ID tracking (1 test)
✅ Error handling (1 test)
✅ Pagination limits (1 test)

### Additional Checks:
✅ TypeScript type checking
✅ Security vulnerability scan
✅ Database migration test
✅ Build verification
✅ Performance testing (on PR)

---

## Deployment Flow

```
Feature Branch → PR → develop → Staging → main → Production
                 ↓       ↓         ↓        ↓        ↓
              PR Check  Tests   Deploy   Tests   Deploy
```

---

## Troubleshooting

### Tests Fail?
1. Check logs in Actions tab
2. Run tests locally: `node test-security-fixes.js`
3. Fix issues and push again

### Deployment Fails?
1. Verify all secrets are set
2. Check deployment logs
3. Ensure server is accessible

### Need Help?
See full documentation: `CI-CD-DOCUMENTATION.md`

---

## Files Created

```
.github/
  workflows/
    ci-cd.yml          # Main CI/CD pipeline
    pr-checks.yml      # Quick PR checks
```

---

**Ready to deploy!** 🚀

Push your code and watch the magic happen in the Actions tab.
