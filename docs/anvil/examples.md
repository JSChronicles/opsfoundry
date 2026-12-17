# Examples

The [Anvil examples directory](https://github.com/JSChronicles/anvil/tree/main/examples)
contains schema v2 configurations for every built-in provider.

## AWS

- [Simple organization](https://github.com/JSChronicles/anvil/blob/main/examples/01-aws-simple-organization.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/02-aws-multi-target.yaml)
- [Include and exclude](https://github.com/JSChronicles/anvil/blob/main/examples/03-aws-include-exclude.yaml)
- [Advanced multi-region audit](https://github.com/JSChronicles/anvil/blob/main/examples/04-aws-advanced.yaml)

Install the AWS SDK with `pip install "anvil[aws]"`, or use
`uv sync --extra aws` in an Anvil source checkout.

For dependency result sharing, recovery, and configured-target fan-in, see the
[AWS Config cleanup workflow](https://github.com/JSChronicles/anvil/blob/main/examples/37-aws-config-cleanup-workflow.yaml).

## Azure

- [Simple subscription](https://github.com/JSChronicles/anvil/blob/main/examples/05-azure-simple-subscription.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/06-azure-multi-target.yaml)
- [Tenant include and exclude](https://github.com/JSChronicles/anvil/blob/main/examples/07-azure-include-exclude.yaml)
- [Advanced resource-group inventory](https://github.com/JSChronicles/anvil/blob/main/examples/08-azure-advanced.yaml)

Install the Azure SDK dependencies with `pip install "anvil[azure]"`, or use
`uv sync --extra azure` in an Anvil source checkout.

## GCP

- [Simple project](https://github.com/JSChronicles/anvil/blob/main/examples/09-gcp-simple-project.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/10-gcp-multi-target.yaml)
- [Project include selection](https://github.com/JSChronicles/anvil/blob/main/examples/11-gcp-include-exclude.yaml)
- [Advanced project inventory](https://github.com/JSChronicles/anvil/blob/main/examples/12-gcp-advanced.yaml)

Install the GCP SDK dependencies with `pip install "anvil[gcp]"`, or use
`uv sync --extra gcp` in an Anvil source checkout.

## GitHub

- [Simple repository](https://github.com/JSChronicles/anvil/blob/main/examples/13-github-simple-repository.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/14-github-multi-target.yaml)
- [Organization and repository selection](https://github.com/JSChronicles/anvil/blob/main/examples/15-github-include-exclude.yaml)
- [Advanced security audit with GitHub App auth](https://github.com/JSChronicles/anvil/blob/main/examples/16-github-advanced.yaml)

GitHub examples cover token auth, GitHub App auth, organization-scoped code
search, repository security settings, rulesets, branch protection, and security
alert listing.

Install the GitHub client dependency with `pip install "anvil[github]"`, or use
`uv sync --extra github` in an Anvil source checkout.

## Cloudflare

- [Simple account](https://github.com/JSChronicles/anvil/blob/main/examples/17-cloudflare-simple-account.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/18-cloudflare-multi-target.yaml)
- [Account and zone selection](https://github.com/JSChronicles/anvil/blob/main/examples/19-cloudflare-include-exclude.yaml)
- [Advanced DNS inventory](https://github.com/JSChronicles/anvil/blob/main/examples/20-cloudflare-advanced.yaml)

Install the Cloudflare client with `pip install "anvil[cloudflare]"`, or use
`uv sync --extra cloudflare` in an Anvil source checkout.

## Datadog

- [Simple organization](https://github.com/JSChronicles/anvil/blob/main/examples/21-datadog-simple-organization.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/22-datadog-multi-target.yaml)
- [Task-level resource selection](https://github.com/JSChronicles/anvil/blob/main/examples/23-datadog-include-exclude.yaml)
- [Advanced observability audit](https://github.com/JSChronicles/anvil/blob/main/examples/24-datadog-advanced.yaml)

Install the Datadog client with `pip install "anvil[datadog]"`, or use
`uv sync --extra datadog` in an Anvil source checkout.

## GitLab

- [Simple project](https://github.com/JSChronicles/anvil/blob/main/examples/25-gitlab-simple-project.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/26-gitlab-multi-target.yaml)
- [Group and project selection](https://github.com/JSChronicles/anvil/blob/main/examples/27-gitlab-include-exclude.yaml)
- [Advanced security audit](https://github.com/JSChronicles/anvil/blob/main/examples/28-gitlab-advanced.yaml)

Install the GitLab client with `pip install "anvil[gitlab]"`, or use
`uv sync --extra gitlab` in an Anvil source checkout.

## PagerDuty

- [Simple account](https://github.com/JSChronicles/anvil/blob/main/examples/29-pagerduty-simple-account.yaml)
- [Multiple targets](https://github.com/JSChronicles/anvil/blob/main/examples/30-pagerduty-multi-target.yaml)
- [Task-level resource selection](https://github.com/JSChronicles/anvil/blob/main/examples/31-pagerduty-include-exclude.yaml)
- [Advanced operations audit](https://github.com/JSChronicles/anvil/blob/main/examples/32-pagerduty-advanced.yaml)

Install the PagerDuty client with `pip install "anvil[pagerduty]"`, or use
`uv sync --extra pagerduty` in an Anvil source checkout.

## 1Password

Install `anvil[1password]` or use `uv sync --extra 1password` in a source
checkout that includes the provider. Set `OP_SERVICE_ACCOUNT_TOKEN` and
replace the placeholder IDs with values from your account.

```yaml
schema_version: 2
targets:
  - name: vault-inventory
    provider:
      name: 1password
      mode: account
    include: [YOUR_VAULT_ID]
    dry_run: true
    tasks:
      - name: list_vault
      - name: list_item
        metadata:
          categories: [Login]
          tags: [production]
      - name: detect_stale_item
        metadata:
          max_age_days: 90
      - name: archive_item
        metadata:
          items: [YOUR_ITEM_ID]
```

Use `list_vault` in an unfiltered `account` target to find vault IDs and
`list_item` to find item IDs. In this example, `archive_item` validates the
item ID and previews the archive. Use `mode: vaults` for separate item
inventory results per vault. [1Password modes and credentials](providers.md#1password)

## JFrog Artifactory

Install `anvil[jfrog-artifactory]` or use `uv sync --extra jfrog-artifactory`
in a source checkout that includes the provider. Set `JFROG_ACCESS_TOKEN`
and use repository keys and build names from your instance.

```yaml
schema_version: 2
targets:
  - name: artifactory-inventory
    provider:
      name: jfrog-artifactory
      mode: instance
      options:
        url: https://example.jfrog.io/artifactory
    include: [libs-release-local]
    tasks:
      - name: list_repository
      - name: list_artifact
        metadata:
          path_prefix: org/example
          max_results: 100
      - name: list_build
        metadata:
          builds: [release-build]
      - name: list_permission
        metadata:
          repositories: [libs-release-local]
```

The Artifactory tasks in this example are read-only. Build names and
repository keys select different resources. [Artifactory mode and credentials](providers.md#jfrog-artifactory)

## Audits and reports

- [Cross-cloud audit reports](https://github.com/JSChronicles/anvil/blob/main/examples/36-cross-cloud-audit-reports.yaml) collects AWS inventory and Cloudflare rulesets for IAM, domain billing, Storage Lens, Identity Center, and WAF reports.
- [Inactive AWS accounts](https://github.com/JSChronicles/anvil/blob/main/examples/38-aws-inactive-account-report.yaml) combines account context, spend, and resource signals.
- [AWS governance](https://github.com/JSChronicles/anvil/blob/main/examples/40-aws-governance.yaml) shows IAM user activity reporting and separate dry-run cleanup examples.
- [Hearth practice site and setup](hearth.md) shows how to share Anvil's HTML reports on GitHub Pages.

## GitHub Actions

For AWS OIDC workflows that execute Anvil and upload generated JSON results as
workflow artifacts, see the
[GitHub Actions examples](https://github.com/JSChronicles/anvil/blob/main/examples/github-actions/README.md).

## Result Examples

The [result examples](https://github.com/JSChronicles/anvil/tree/main/examples/Results)
show structured task return values and `ActionRecorder` usage.

## Repository Template

Create a dedicated task repository with the
[foundry-anvil-template](https://github.com/JSChronicles/foundry-anvil-template).
It provides a project layout for custom tasks and processors, YAML examples,
validation, and CI outside the main Anvil repository.

## Standalone AWS Multi-Account Template

If you need a small AWS Organizations script instead of the Anvil framework,
start with the
[standalone multi-account template](templates/aws_multi_account_template.py).

It includes active-account discovery, include/exclude filters, parallel account
execution, multiple regions, member-account role assumption, dry-run handling,
and JSON output. Replace `account_task()` with the work for your script and
adapt the example arguments as needed.
