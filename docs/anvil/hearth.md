# Publish audit reports with Anvil Hearth

Anvil tasks collect audit data and Anvil processors generate the HTML reports.
Hearth publishes those reports to GitHub Pages with a searchable index and
per-audit refresh times. Try the [practice site](hearth-demo/index.html) to
explore the IAM user and WAF reports with fictional data.

## Set up a repository

1. Start with [foundry-anvil-template](https://github.com/JSChronicles/foundry-anvil-template) and keep your Anvil run configurations under `yaml/`.
2. Uncomment an audit in `hearth/config.yaml` or add an entry pointing to an existing Anvil config. List the processors to run on the finished results. Use the optional `reports` mapping for HTML display titles. [Hearth registry examples](https://github.com/JSChronicles/foundry-anvil-template/blob/main/hearth/config.yaml)
3. Under **Settings → Pages**, set the source to **GitHub Actions**. Check who can view the site before publishing audit data. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. Copy the example workflow to `.github/workflows/hearth.yaml` in your repository. For AWS audits using OIDC, set the repository variable `ANVIL_AWS_ROLE_ARN` to the role your workflow should assume. [Example workflow](https://github.com/JSChronicles/foundry-anvil-template/blob/main/examples/github-actions/hearth.yaml) · [Hearth setup in the template](https://github.com/JSChronicles/foundry-anvil-template/tree/main/hearth)

## Refresh reports

The example workflow runs all configured audits on pushes to `main` and on
its weekly schedule. Its daily schedule selects audits marked `schedule: daily`.
You can also run **Anvil Hearth** from the Actions tab and enter audit IDs to
refresh selected reports. Run all audits once before using a partial refresh so
there is a saved site to carry forward. Skipped audits keep their previous
reports. If a refresh produces no new report for an audit, Hearth can retain
that audit's saved report and show the failure on the index.

Hearth publishes the HTML reports under their audit IDs. The workflow stores
the raw Anvil results separately as an Actions artifact.
[Inputs for each report](built-in-components.md#built-in-processors)
