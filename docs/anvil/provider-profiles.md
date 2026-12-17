# Provider Profiles

Provider profiles keep reusable authentication and endpoint settings outside
workflow YAML. Anvil searches these sources in order and uses the first match:

1. The file selected by `ANVIL_CONFIG`.
2. `./pyproject.toml` containing `[tool.anvil.providers]` or a subtable.
3. `./anvil.toml`.
4. `./.anvil/anvil.toml`.
5. `~/.anvil/anvil.toml`.

Project paths are relative to the directory where you run Anvil. For an
existing `~/.anvil/config.toml`, rename it to `~/.anvil/anvil.toml` or set
`ANVIL_CONFIG` to its original path.

Profiles are optional for 1Password, Cloudflare, Datadog, GitHub, GitLab,
JFrog Artifactory, and PagerDuty. AWS uses boto3 profiles or its normal credential
chain, Azure uses explicit service-principal settings or
`DefaultAzureCredential`, and GCP uses a credentials file or application-default
credentials.

Standalone TOML profiles use provider and profile names as table keys:

```toml
[providers.cloudflare.security]
api_token_env = "CLOUDFLARE_SECURITY_TOKEN"

[providers.github.work]
token_env = "GITHUB_WORK_TOKEN"
api_url = "https://api.github.com"

[providers.gitlab.default]
token_env = "GITLAB_TOKEN"
url = "https://gitlab.example.com"
```

In a project's `pyproject.toml`, prefix the same tables with `tool.anvil`.
For example, `[providers.github.work]` becomes
`[tool.anvil.providers.github.work]`.

Profile fields should reference environment-variable names or provider-native
credential locations. Do not store tokens, keys, or client secrets in this
file.

## Named and Default Profiles

Select a named profile in target options:

```yaml
provider:
  name: github
  mode: repositories
  options:
    profile: work
# ...
```

A profile named `default` is selected automatically when no named profile or
inline profile fields are configured:

```yaml
provider:
  name: gitlab
  mode: projects
  options: {}
# Uses providers.gitlab.default.
```

If no `default` table exists, Anvil leaves profile fields unset and the provider
uses its normal environment variables, SDK credential chain, workload identity,
or other provider-native fallback where supported. Anvil does not require
`~/.anvil/anvil.toml` to exist.

A named profile cannot be mixed with inline profile fields such as
`token_env`, `api_url`, `site`, or `url`. Provider-specific selectors that are
not profile fields remain inline.

## Cloudflare: Shared Auth, Inline Account Selection

Use one authentication profile with different account or zone selections:

```toml
[providers.cloudflare.security]
api_token_env = "CLOUDFLARE_SECURITY_TOKEN"
base_url = "https://api.cloudflare.com/client/v4"
```

```yaml
provider:
  name: cloudflare
  mode: zones
  options:
    profile: security
    account_id: '11111111111111111111111111111111'
include:
  - aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
# ...
```

`account_id` is a target selector, so it can accompany `profile`. Cloudflare
profiles support token authentication or the paired global API key and email
environment-variable names.

## GitHub: Token and App Profiles

Separate human or automation token access from GitHub App access:

```toml
[providers.github.readonly]
token_env = "GITHUB_READONLY_TOKEN"

[providers.github.security_app]
app_id = "12345"
private_key_env = "GITHUB_APP_PRIVATE_KEY"
api_url = "https://api.github.com"
api_version = "2022-11-28"
```

```yaml
provider:
  name: github
  mode: repositories
  options:
    profile: security_app
include:
  - octo-org/platform-api
# ...
```

Use exactly one of `private_key_env` or `private_key_path` for app
authentication.

## GitLab: Multiple Instances and Auth Types

Profiles are useful when workflows span GitLab.com and a self-managed instance:

```toml
[providers.gitlab.default]
token_env = "GITLAB_COM_TOKEN"

[providers.gitlab.corporate]
url = "https://gitlab.example.com"
auth_type = "oauth"
token_env = "GITLAB_CORPORATE_TOKEN"
ca_cert_path = "C:/certificates/corporate-ca.pem"
```

```yaml
provider:
  name: gitlab
  mode: groups
  options:
    profile: corporate
include:
  - platform/security
# ...
```

GitLab supports `private` and `oauth` auth types.

## Datadog: Organizations on Different Sites

Configure one target and profile per key-bound organization:

```toml
[providers.datadog.production]
site = "datadoghq.com"
api_key_env = "DD_PRODUCTION_API_KEY"
app_key_env = "DD_PRODUCTION_APP_KEY"

[providers.datadog.europe]
site = "datadoghq.eu"
api_key_env = "DD_EU_API_KEY"
app_key_env = "DD_EU_APP_KEY"
```

```yaml
provider:
  name: datadog
  mode: organization
  options:
    profile: europe
# ...
```

## 1Password and Artifactory Profiles

Use profiles to share 1Password service account credentials or an Artifactory
service URL and token reference across targets:

```toml
[providers.1password.readonly]
token_env = "OP_READONLY_SERVICE_ACCOUNT_TOKEN"

[providers.jfrog-artifactory.production]
url = "https://example.jfrog.io/artifactory"
token_env = "JFROG_PRODUCTION_TOKEN"
```

Set `provider.options.profile` to `readonly` or `production` for the
matching provider. Keep vault IDs and repository keys in the target YAML.

## PagerDuty: Regional API Endpoints

Use separate profiles for account credentials and endpoints:

```toml
[providers.pagerduty.production]
token_env = "PAGERDUTY_PRODUCTION_TOKEN"
subdomain = "acme"

[providers.pagerduty.europe]
token_env = "PAGERDUTY_EU_TOKEN"
api_url = "https://api.eu.pagerduty.com"
subdomain = "acme-eu"
```

PagerDuty profiles may also set `auth_type` and `from_email` when required by
the selected API operations.

## Operational Practices

- Use descriptive profile names such as `readonly`, `security_app`, or
  `production-eu`.
- Store secrets in a shell, CI secret store, or workload identity system.
- Give each environment variable the narrowest practical permissions.
- Keep target selectors in YAML so workflow scope remains reviewable.
- Use `anvil validate --auth --config-file targets.yaml` before a run.
- Avoid putting credential values in logs, task results, processor output, or
  profile names.
