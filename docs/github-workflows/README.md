# GitHub workflows (manual install)

The automation environment that authored the v2 branch cannot push
`.github/workflows/` files (GitHub App lacks the `workflows` permission), so
the CI and deploy workflows live here instead.

To activate them, copy both files into `.github/workflows/` and commit from
any normally-authorized client:

```bash
mkdir -p .github/workflows
cp docs/github-workflows/ci.yml .github/workflows/ci.yml
cp docs/github-workflows/deploy.yml .github/workflows/deploy.yml
git add .github && git commit -m "ci: enable workflows" && git push
```

- `ci.yml` — lint + tests + production build on every PR and push to main.
- `deploy.yml` — deploys Firebase Hosting on pushes to main once the
  `FIREBASE_SERVICE_ACCOUNT_DEEPSHOT` secret exists (skips gracefully until
  then). Create it with `firebase init hosting:github`.
