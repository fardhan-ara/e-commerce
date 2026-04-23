# CI/CD PIPELINE DOCUMENTATION

## Overview

Automated CI/CD pipeline menggunakan GitHub Actions untuk testing, security scanning, dan deployment.

---

## 📋 Pipeline Structure

### 1. Main Pipeline (`ci-cd.yml`)
Runs on: `push` to `main`/`develop`, `pull_request`, manual trigger

**9 Jobs**:
1. ✅ Security Tests
2. ✅ Code Quality
3. ✅ Database Migration Test
4. ✅ Build Test
5. ✅ Security Scan
6. ✅ Deploy to Staging (develop branch)
7. ✅ Deploy to Production (main branch)
8. ✅ Performance Test (PR only)
9. ✅ Notifications

### 2. PR Checks (`pr-checks.yml`)
Runs on: `pull_request`

**Quick checks**:
- TypeScript validation
- Security audit
- Build verification
- Auto-comment on PR

---

## 🔄 Workflow Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Push to Branch                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│              Parallel Jobs (1-5)                         │
├─────────────────────────────────────────────────────────┤
│  1. Security Tests    │  2. Code Quality                │
│  3. Migration Test    │  4. Build Test                  │
│  5. Security Scan     │                                 │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
                    All Pass? ───No──> ❌ Fail & Notify
                          │
                         Yes
                          │
                          ▼
              ┌───────────┴───────────┐
              │                       │
         develop branch          main branch
              │                       │
              ▼                       ▼
      Deploy to Staging      Deploy to Production
              │                       │
              ▼                       ▼
        Smoke Tests              Smoke Tests
              │                       │
              ▼                       ▼
          ✅ Done                 ✅ Done
                                      │
                                      ▼
                              Create Git Tag
```

---

## 🚀 Setup Instructions

### 1. GitHub Repository Setup

#### Enable GitHub Actions
1. Go to repository Settings
2. Actions → General
3. Enable "Allow all actions and reusable workflows"

#### Add Secrets
Go to Settings → Secrets and variables → Actions

**Required Secrets**:
```
DATABASE_URL              # Production database URL
REDIS_PASSWORD            # Production Redis password
JWT_SECRET                # Production JWT secret
JWT_REFRESH_SECRET        # Production refresh secret
MIDTRANS_SERVER_KEY       # Production Midtrans key
MIDTRANS_CLIENT_KEY       # Production Midtrans client key
```

**Optional Secrets** (for deployment):
```
SSH_PRIVATE_KEY           # For SSH deployment
DEPLOY_HOST               # Server hostname
DEPLOY_USER               # Server username
AWS_ACCESS_KEY_ID         # For AWS deployment
AWS_SECRET_ACCESS_KEY     # For AWS deployment
SLACK_WEBHOOK_URL         # For Slack notifications
DISCORD_WEBHOOK_URL       # For Discord notifications
```

#### Configure Environments
1. Go to Settings → Environments
2. Create two environments:
   - `staging`
   - `production`
3. Add protection rules for production:
   - ✅ Required reviewers
   - ✅ Wait timer (optional)

---

### 2. Branch Strategy

```
main (production)
  │
  ├── develop (staging)
  │     │
  │     ├── feature/new-feature
  │     ├── fix/bug-fix
  │     └── hotfix/critical-fix
  │
  └── hotfix/emergency (direct to main)
```

**Workflow**:
1. Create feature branch from `develop`
2. Make changes & commit
3. Create PR to `develop`
4. PR checks run automatically
5. After review, merge to `develop`
6. Auto-deploy to staging
7. Test on staging
8. Create PR from `develop` to `main`
9. After review, merge to `main`
10. Auto-deploy to production

---

## 🧪 Job Details

### Job 1: Security Tests

**Duration**: ~5 minutes

**What it does**:
- Spins up PostgreSQL & Redis
- Installs dependencies
- Runs database migrations
- Seeds test data
- Starts backend server
- Runs 15 automated security tests
- Verifies all security fixes

**Tests**:
- Password validation (5 tests)
- Token validation (3 tests)
- Max length validation (3 tests)
- Security headers (1 test)
- Request ID (1 test)
- Error handling (1 test)
- Pagination limits (1 test)

**Fails if**: Any security test fails

---

### Job 2: Code Quality

**Duration**: ~2 minutes

**What it does**:
- TypeScript type checking (backend & frontend)
- npm audit for vulnerabilities
- Code quality checks

**Fails if**: 
- TypeScript errors
- High/critical vulnerabilities found

---

### Job 3: Database Migration Test

**Duration**: ~2 minutes

**What it does**:
- Tests Prisma migrations
- Verifies unique constraints
- Checks database schema

**Fails if**: 
- Migration fails
- Constraints missing

---

### Job 4: Build Test

**Duration**: ~3 minutes

**What it does**:
- Builds frontend for production
- Verifies build output
- Uploads artifacts

**Fails if**: Build fails

---

### Job 5: Security Scan

**Duration**: ~3 minutes

**What it does**:
- Runs Trivy vulnerability scanner
- Scans for CVEs in dependencies
- Uploads results to GitHub Security

**Fails if**: Critical vulnerabilities found

---

### Job 6: Deploy to Staging

**Duration**: ~5 minutes

**Triggers**: Push to `develop` branch

**What it does**:
- Downloads build artifacts
- Deploys to staging server
- Runs smoke tests
- Sends notification

**Requires**: All previous jobs pass

---

### Job 7: Deploy to Production

**Duration**: ~5 minutes

**Triggers**: Push to `main` branch

**What it does**:
- Downloads build artifacts
- Deploys to production server
- Runs smoke tests
- Creates git tag
- Sends notification

**Requires**: 
- All previous jobs pass
- Manual approval (if configured)

---

### Job 8: Performance Test

**Duration**: ~5 minutes

**Triggers**: Pull requests only

**What it does**:
- Runs Apache Bench load test
- Tests 1000 requests with 10 concurrent
- Uploads performance results

**Fails if**: Performance degradation detected

---

### Job 9: Notifications

**Duration**: ~1 minute

**What it does**:
- Checks all job statuses
- Sends success/failure notifications
- Can integrate with Slack, Discord, Email

---

## 📊 Monitoring & Logs

### View Pipeline Status

**GitHub UI**:
1. Go to repository
2. Click "Actions" tab
3. See all workflow runs

**Status Badge**:
Add to README.md:
```markdown
![CI/CD](https://github.com/USERNAME/REPO/workflows/CI%2FCD%20Pipeline/badge.svg)
```

### View Logs

1. Click on workflow run
2. Click on job name
3. Expand step to see logs

### Download Artifacts

1. Go to workflow run
2. Scroll to "Artifacts" section
3. Download:
   - `security-test-results`
   - `frontend-build`
   - `performance-results`

---

## 🔧 Customization

### Add Slack Notifications

```yaml
- name: Send Slack notification
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
    payload: |
      {
        "text": "Deployment to production completed!",
        "blocks": [
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "✅ *Deployment Successful*\nBranch: ${{ github.ref_name }}\nCommit: ${{ github.sha }}"
            }
          }
        ]
      }
```

### Add Discord Notifications

```yaml
- name: Send Discord notification
  uses: sarisia/actions-status-discord@v1
  with:
    webhook: ${{ secrets.DISCORD_WEBHOOK_URL }}
    title: "Deployment Status"
    description: "Production deployment completed"
    color: 0x00ff00
```

### Add Email Notifications

```yaml
- name: Send email
  uses: dawidd6/action-send-mail@v3
  with:
    server_address: smtp.gmail.com
    server_port: 465
    username: ${{ secrets.EMAIL_USERNAME }}
    password: ${{ secrets.EMAIL_PASSWORD }}
    subject: "Deployment Status"
    body: "Production deployment completed successfully"
    to: team@example.com
```

### Add AWS Deployment

```yaml
- name: Deploy to AWS
  uses: aws-actions/configure-aws-credentials@v4
  with:
    aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
    aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
    aws-region: us-east-1

- name: Deploy to S3
  run: |
    aws s3 sync dist/ s3://your-bucket-name --delete

- name: Invalidate CloudFront
  run: |
    aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

### Add Vercel Deployment

```yaml
- name: Deploy to Vercel
  uses: amondnet/vercel-action@v25
  with:
    vercel-token: ${{ secrets.VERCEL_TOKEN }}
    vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
    vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
    vercel-args: '--prod'
```

---

## 🐛 Troubleshooting

### Issue: Tests Fail on CI but Pass Locally

**Cause**: Environment differences

**Solution**:
```bash
# Run tests with same environment as CI
export NODE_ENV=test
export DATABASE_URL="postgresql://testuser:testpass@localhost:5432/ecommerce_test"
npm test
```

### Issue: Database Connection Fails

**Cause**: PostgreSQL service not ready

**Solution**: Already handled with health checks in workflow

### Issue: Build Artifacts Not Found

**Cause**: Build step failed

**Solution**: Check build logs, ensure all dependencies installed

### Issue: Deployment Fails

**Cause**: Missing secrets or wrong configuration

**Solution**: 
1. Verify all secrets are set
2. Check deployment script
3. Test deployment manually first

---

## 📈 Performance Benchmarks

### Expected Durations:

| Job | Duration | Status |
|-----|----------|--------|
| Security Tests | 5 min | ✅ |
| Code Quality | 2 min | ✅ |
| Migration Test | 2 min | ✅ |
| Build Test | 3 min | ✅ |
| Security Scan | 3 min | ✅ |
| Deploy Staging | 5 min | ✅ |
| Deploy Production | 5 min | ✅ |
| Performance Test | 5 min | ✅ |
| Notifications | 1 min | ✅ |

**Total Pipeline**: ~15-20 minutes (parallel execution)

---

## 🔒 Security Best Practices

### ✅ Implemented:
- Secrets stored in GitHub Secrets
- No credentials in code
- Separate environments (staging/production)
- Manual approval for production
- Security scanning on every push
- Automated vulnerability checks

### 🔐 Additional Recommendations:
1. Enable branch protection rules
2. Require PR reviews before merge
3. Enable signed commits
4. Use CODEOWNERS file
5. Enable Dependabot alerts
6. Regular security audits

---

## 📝 Maintenance

### Weekly:
- [ ] Review failed workflows
- [ ] Check security scan results
- [ ] Update dependencies

### Monthly:
- [ ] Review and update secrets
- [ ] Check performance trends
- [ ] Update GitHub Actions versions

### Quarterly:
- [ ] Full security audit
- [ ] Review deployment process
- [ ] Update documentation

---

## 🎯 Success Metrics

### Pipeline Health:
- ✅ Success rate > 95%
- ✅ Average duration < 20 min
- ✅ Zero security vulnerabilities
- ✅ All tests passing

### Deployment Metrics:
- ✅ Deployment frequency: Multiple per day
- ✅ Lead time: < 1 hour
- ✅ MTTR: < 30 minutes
- ✅ Change failure rate: < 5%

---

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Prisma CI/CD Guide](https://www.prisma.io/docs/guides/deployment)
- [Node.js CI Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)

---

## 🆘 Support

**Issues with CI/CD?**
1. Check workflow logs
2. Review this documentation
3. Check GitHub Actions status page
4. Contact DevOps team

---

**CI/CD Pipeline Ready!** 🚀

All automated testing, security scanning, and deployment configured.
Push to `develop` or `main` to trigger the pipeline.
