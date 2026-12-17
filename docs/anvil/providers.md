# Provider Reference

Providers own authentication, location discovery, target resolution, and the
session passed to tasks. Use `anvil list --providers` to inspect installed
providers and `anvil validate --providers` to validate their contracts.

Install only the SDK extras required by your workflows:

```console
pip install anvil
pip install "anvil[1password]"
pip install "anvil[aws]"
pip install "anvil[azure]"
pip install "anvil[cloudflare]"
pip install "anvil[datadog]"
pip install "anvil[gcp]"
pip install "anvil[github]"
pip install "anvil[gitlab]"
pip install "anvil[jfrog-artifactory]"
pip install "anvil[pagerduty]"
```

Use a release or source checkout that includes the provider. The base
installation includes the CLI. `anvil[all]` installs every provider SDK.

## At a Glance

| Provider | Modes | Default location | Target filtering |
| --- | --- | --- | --- |
| 1Password | `account`, `vaults` | `global` | Vault IDs. `account` keeps one result and `vaults` creates one result per selected vault |
| AWS | `organization`, `accounts` | `us-east-1` | Discovery include/exclude or explicit account IDs |
| Azure | `tenant`, `subscriptions` | `eastus` | Discovery include/exclude or explicit subscription IDs |
| Cloudflare | `accounts`, `zones` | `global` | Discovery include/exclude or explicit IDs |
| Datadog | `organization` | `global` | None; one organization per target |
| GCP | `projects`; `organization` reserved | `us-central1` | Project discovery or explicit project IDs |
| GitHub | `organizations`, `repositories` | `global` | Explicit include required |
| GitLab | `groups`, `projects` | `global` | Discovery include/exclude or explicit IDs/paths |
| JFrog Artifactory | `instance` | `global` | Repository keys within one Artifactory instance |
| PagerDuty | `account` | `global` | None; one account per target |

See [selectors and regions](selectors-and-regions.md) for complete filtering,
special keyword, `all`, and glob rules.

The [built-in components](built-in-components.md) page lists the stock tasks
for every provider, their target assumptions, and their important metadata
inputs.

## Authentication Check Depth

`anvil validate --auth --config-file targets.yaml` always validates the target
shape and configured credential source, but not every provider performs a live
request at this phase:

| Provider | Authentication validation |
| --- | --- |
| 1Password | Authenticates the SDK with the service account token |
| AWS | Live STS identity check |
| Azure | Live Azure Resource Manager token acquisition |
| Cloudflare | Credential resolution and client construction; permissions deferred |
| Datadog | Live API/application-key validation |
| GCP | Deferred until runtime session construction |
| GitHub | Token or App setting resolution; no API request |
| GitLab | Live authenticated API request |
| JFrog Artifactory | Token resolution and SDK client construction. Permissions are checked by tasks |
| PagerDuty | Token resolution and client construction; no API request |

Discovery and task execution can still reveal resource-level permission gaps
after an authentication check succeeds.

## 1Password

Set `OP_SERVICE_ACCOUNT_TOKEN` to a 1Password service account token. Set
`provider.options.token_env` to use a different environment variable, or
select a [provider profile](provider-profiles.md). Both modes use `global`.

```yaml
provider:
  name: 1password
  mode: account
  options:
    token_env: OP_SERVICE_ACCOUNT_TOKEN
include:
  - YOUR_VAULT_ID
tasks:
  - name: list_vault
  - name: list_item
```

- `account` produces one execution result. `list_vault` lists visible vaults
  when the target has no filter. `list_item` and `detect_stale_item` require
  `metadata.vaults` without a target filter. When a filter is present, task
  metadata can narrow the allowed vault IDs.
- `vaults` produces one execution result per selected vault. Use `include`
  for exact IDs, `exclude` to skip discovered vaults, or omit both to discover
  all vaults visible to the token. Item tasks use the current vault.

Use `list_vault` in `account` mode to look up IDs. Give the service account
read access to the selected vaults and write access when archiving.

## AWS

Use `organization` to discover active organization accounts. Use `accounts`
for explicit account IDs. `profile` selects a boto3 profile, and `role_name`
enables role assumption into selected accounts.

```yaml
provider:
  name: aws
  mode: organization
  options:
    profile: security-audit
    role_name: OrganizationAccountAccessRole
exclude:
  - payer
regions:
  - us-*
# ...
```

In `accounts` mode, `include` is required. Without `role_name`, exactly one
account must be selected and the current credentials must resolve directly to
that account. AWS tasks receive a boto3-compatible session scoped to the
current account and Region.

## Azure

Use `tenant` to discover subscriptions or `subscriptions` with an explicit
`include` list. Omit auth options to use `DefaultAzureCredential`.

```yaml
provider:
  name: azure
  mode: tenant
  options:
    tenant_id: 11111111-2222-3333-4444-555555555555
include:
  - aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee
regions:
  - eastus
# ...
```

For client-secret auth, provide `tenant_id`, `client_id`, and `client_secret`
together. Without `client_secret`, `client_id` can select a managed identity.
Azure tasks receive the credential, subscription ID, and location context.

## Cloudflare

Use `accounts` for account-member or zone inventory and `zones` for DNS work.
Targets use only `global`.

```yaml
provider:
  name: cloudflare
  mode: zones
  options:
    api_token_env: CLOUDFLARE_API_TOKEN
    account_id: '11111111111111111111111111111111'
include:
  - aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
regions:
  - global
# ...
```

`account_id` is valid only in `zones` mode. Authenticate with `api_token_env`
or the paired `api_key_env` and `api_email_env`. `base_url` supports alternate
API endpoints. Shared [provider profiles](provider-profiles.md) are supported.

## Datadog

Each target represents one key-bound Datadog organization. `include` and
`exclude` are not supported, and the location is always `global`.

```yaml
provider:
  name: datadog
  mode: organization
  options:
    site: datadoghq.eu
    api_key_env: DD_API_KEY
    app_key_env: DD_APP_KEY
regions:
  - global
# ...
```

Use `site` as a hostname, not a URL. Configure multiple top-level targets and
profiles for multiple organizations or sites.

## GCP

Use `projects` with explicit project IDs or omit `include` to discover
accessible projects. `organization` and `organization_id` are reserved, but
organization discovery is not implemented.

```yaml
provider:
  name: gcp
  mode: projects
  options:
    quota_project_id: anvil-billing-project
include:
  - anvil-production
regions:
  - us-*
# ...
```

Omit `credentials_path` to use application-default credentials. When supplied,
it selects a credentials file. GCP resolves Compute regions whose status is
`UP` and passes project, quota-project, credential, and region context to tasks.

## GitHub

Both modes require `include`. Organization values are owner logins; repository
values use `owner/repository`. `exclude` is not supported, and the location is
always `global`.

```yaml
provider:
  name: github
  mode: repositories
  options:
    token_env: GITHUB_TOKEN
include:
  - octo-org/platform-api
regions:
  - global
# ...
```

Authenticate with a token or a GitHub App using `app_id` plus exactly one of
`private_key_env` or `private_key_path`. `api_url` and `api_version` support
GitHub Enterprise and explicit API versions. Shared profiles are supported.

## GitLab

Use `groups` or `projects`. Omit selection to discover visible resources, use
`include` for exact numeric IDs or paths, or use `exclude` with discovery.

```yaml
provider:
  name: gitlab
  mode: projects
  options:
    token_env: GITLAB_TOKEN
    url: https://gitlab.example.com
include:
  - platform/application-api
regions:
  - global
# ...
```

`token_env` is required directly or through a profile. `auth_type` accepts
`private` or `oauth`, and `ca_cert_path` supports private certificate
authorities. GitLab targets use only `global`.

## JFrog Artifactory

Use `instance` for one configured Artifactory service URL at `global`.
Set `JFROG_ACCESS_TOKEN` to an Artifactory access token. The `url` option
requires the HTTPS Artifactory service URL. `token_env` and `url` can be
set inline or through a [provider profile](provider-profiles.md).

```yaml
provider:
  name: jfrog-artifactory
  mode: instance
  options:
    url: https://example.jfrog.io/artifactory
    token_env: JFROG_ACCESS_TOKEN
exclude:
  - libs-snapshot-local
tasks:
  - name: list_repository
```

Target-level `include` and `exclude` use exact repository keys. Without a
filter, inventory tasks can use every visible repository. They report
unknown or inaccessible filter keys as errors. `list_artifact` and
`list_permission` also accept `metadata.repositories` to narrow that
selection. `list_build` uses build names because build-info has its own
resource boundary. Give the token access to the repositories, build-info,
or Access permission targets required by each task.

## PagerDuty

Each target represents one PagerDuty account. Target-level `include` and
`exclude` are not supported, and the location is always `global`.

```yaml
provider:
  name: pagerduty
  mode: account
  options:
    token_env: PAGERDUTY_API_TOKEN
    subdomain: acme
regions:
  - global
# ...
```

`auth_type` accepts `token` or `bearer`. Use `api_url` for regional endpoints
and `from_email` when an API operation requires a requester identity. Configure
one top-level target per account.

## Validate Before Running

```console
anvil validate --providers
anvil validate --config-file targets.yaml
anvil validate --auth --config-file targets.yaml
```

Provider contract and configuration validation are offline. Authentication
validation calls the selected provider's access check but does not run tasks.
