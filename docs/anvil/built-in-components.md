# Built-in Components

Anvil ships universal tasks, provider-specific tasks, and result processors.
The installed catalog is authoritative for the environment:

```console
anvil list --tasks
anvil list --processors
anvil validate --tasks --processors
```

Use `anvil list --tasks <name> --detail` for a unique task name or
`anvil list --processors <name> --detail` for generated documentation from the
component's current `run()` docstring. Some task names intentionally occur in
multiple provider packages; configuration resolves them in the selected
provider's catalog.

## Universal Tasks

| Task | Purpose |
| --- | --- |
| `noop` | Successful smoke-test task |
| `noop_fail` | Intentional failure for error-path and reporting tests |

Universal tasks use the provider-neutral task contract and can run with any
provider that supports their declared scope.

## 1Password Tasks

All four tasks use `target` scope. In `account` mode, `list_vault` and
item tasks honor the target's vault filters. `metadata.vaults` can narrow
the vaults for item tasks in account mode. Without a target filter, item
tasks in account mode require `metadata.vaults`. In `vaults` mode, item
tasks use the current vault.

| Task | Target and metadata |
| --- | --- |
| `list_vault` | Account mode. Return visible vault IDs and titles. |
| `list_item` | List active item summaries. Optional `items` and `titles` match exact values, `categories` matches any category case-insensitively, and `tags` requires all listed tags. Items must match every supplied filter. |
| `detect_stale_item` | Return SARIF-compatible findings for active items whose last-modified age exceeds `max_age_days` (default 90). Optional `categories` and `tags` use the same matching as `list_item`. |
| `archive_item` | Archive explicit IDs in `items`. Select exactly one vault per invocation. Dry run validates IDs and previews writes. Items already archived are skipped. |

Item inventory returns summary metadata such as category, tags, and timestamps.
The stale-item check uses the item's modification date as a review signal.

## AWS Tasks

| Task | Scope | Purpose and important metadata |
| --- | --- | --- |
| `compare_asg_to_cluster_instances` | `region` | Compare ECS container instances with `<cluster>-asg`; requires `clusters`, optionally `ecs_region` |
| `count_subnets_with_timings` | `region` | Count subnets and expose API timing/retry data |
| `count_vpc` | `region` | Count and list VPC IDs in the current Region |
| `detect_deprecated_lambda_runtimes` | `region` | Return SARIF-compatible findings; requires `runtimes` |
| `get_aws_inline_policies` | `target` | Collect IAM user, role, and group inline policies; optional `types` (`user`, `role`, `group`) |
| `get_aws_sso_inline_policies` | `configured_target` | Collect IAM Identity Center permission-set inline policies; optional `identity_center_region` |
| `get_organization_structure` | `configured_target` | Collect OUs, accounts, SCPs, and Control Tower controls from the management account |
| `list_lambdas_by_runtime` | `region` | List Lambda functions matching required `runtimes` |
| `list_iam_user` | `target` | Inventory IAM users, console access, access keys, and inactivity; optional `users` and `inactive_days` (default 60) |
| `list_route53_domain` | `target` | Inventory Route 53 domain registrations and their latest recorded billing prices |
| `list_sso_permission_assignment` | `configured_target` | Inventory IAM Identity Center permission-set assignments across active accounts; use the Identity Center region |
| `list_storage_lens_usage` | `configured_target` | Aggregate the latest S3 Storage Lens exports by account; configure the export bucket and organization prefixes |
| `list_waf_cloudfront_resource` | `target` | Inventory CloudFront distributions, their origins, and associated web ACLs |
| `list_waf_regional_resource` | `region` | Inventory public regional resources and their AWS WAF associations |
| `disable_old_access_key` | `target` | Review or disable aged IAM access keys; honors dry run |
| `remove_default_vpc` | `region` | Review or remove unused default VPCs and their default components; honors dry run |
| `remove_lambda_version` | `region` | Review old Lambda versions and affected aliases; honors dry run |
| `remove_unused_assigned_permission_set` | `configured_target` | Review or deprovision unused Identity Center permission sets in selected accounts; honors dry run |
| `remove_cloudformation_stack` | `target` | Remove exact stacks selected per account with optional retention of stuck resources; honors dry run |
| `remove_iam_role` | `target` | Remove required IAM `roles` after cleaning attached resources; honors dry run |
| `remove_iam_user` | `target` | Remove required IAM `users` after cleaning their attached resources; honors dry run |
| `remove_idc_user` | `configured_target` | Remove selected Identity Center users; accepts `users`, `status`, and optional `identity_center_region` |
| `remove_missing_group_assignments` | `configured_target` | Remove assignments for missing Identity Center groups; optional `identity_center_region` |

See [Task Scopes](task-scopes.md) for why account-wide and shared-control-plane
tasks must not use the default region scope.

## Azure and GCP Tasks

| Provider | Task | Purpose |
| --- | --- | --- |
| Azure | `count_resource_groups` | Count subscription resource groups; target-scoped and not location-filtered |
| GCP | `get_project_info` | Return Resource Manager metadata for the current project |

## Cloudflare Tasks

| Task | Required target | Purpose and important metadata |
| --- | --- | --- |
| `list_account_member` | Account | List members; optional `members` and `max_results` |
| `list_zone` | Account | List visible zones; optional `max_results` |
| `list_dns_record` | Zone | List DNS records; optional `max_results` |
| `list_account_waf_ruleset` | Account | List account-level managed and custom firewall rulesets |
| `list_zone_waf_ruleset` | Zone | List zone-level managed and custom firewall rulesets |
| `remove_account_member` | Account | Remove required `members`; honors dry run and preserves partial failure results |

## Datadog Tasks

| Task | Purpose and important metadata |
| --- | --- |
| `list_dashboard` | List dashboards; optional `max_results` |
| `list_monitor` | List monitors; optional `max_results` |
| `list_user` | List users; optional `users` and `max_results` |
| `disable_user` | Disable required `users`; honors dry run and preserves partial failure results |

## GitHub Tasks

Repository audit and alert tasks require repository targets unless noted.
Organization membership tasks require organization targets.

| Task | Target and purpose |
| --- | --- |
| `audit_branch_protection` | Repository branch protection; optional `branch` |
| `audit_repo_security_settings` | Repository security and merge settings |
| `audit_rulesets` | Repository rulesets; optional result limit and parent inclusion |
| `list_code_scanning_alert` | Organization or repository code-scanning alerts with supported API filters |
| `list_dependabot_alert` | Organization or repository Dependabot alerts with supported API filters |
| `list_secret_scanning_alert` | Organization or repository secret-scanning alerts with supported API filters |
| `search_code` | Organization or repository code search; requires `query`, optionally `max_results` and `highlight` |
| `list_member` | Organization members; optional `members` and `max_results` |
| `list_team` | Organization teams; optional `teams` and `max_results` |
| `list_team_member` | Members of required `teams`; optional `members` and `max_results` |
| `remove_member` | Remove required organization `members`; honors dry run |
| `remove_team` | Delete required organization `teams`; honors dry run |
| `remove_team_member` | Remove required `members` from required `teams`; honors dry run |

## GitLab Tasks

| Task | Target and purpose |
| --- | --- |
| `audit_branch_protection` | Audit project protected branches |
| `audit_repo_security_settings` | Audit project security settings |
| `audit_rulesets` | Audit project push rules and approval configuration |
| `list_code_scanning_alert` | List project SAST findings |
| `list_dependabot_alert` | List project dependency findings |
| `list_secret_scanning_alert` | List project secret-detection findings |
| `search_code` | Search project blobs; requires `query`, optionally `max_results` |
| `list_member` | List group or project members; optional `members` and `max_results` |
| `remove_member` | Remove required member IDs from a group or project; honors dry run |

## JFrog Artifactory Tasks

All four tasks use `target` scope in `instance` mode. Repository-level task
filters can narrow the instance's `include` or `exclude` selection.
For the tasks with `max_results`, the default is 1,000 returned entries.

| Task | Purpose and metadata |
| --- | --- |
| `list_repository` | List visible repository keys, types, and package types using the target filters. |
| `list_artifact` | List file metadata through AQL. Optional `repositories`, repository-relative folder `path_prefix`, and `max_results`. |
| `list_build` | List build-info names and last run start times. Optional `builds` and `max_results`. Repository filters are independent of build-info. |
| `list_permission` | List matching repository permission targets, path patterns, and user/group grants. Optional `repositories`, `permissions`, and `max_results`. |

## PagerDuty Tasks

| Task | Purpose and important metadata |
| --- | --- |
| `list_escalation_policy` | List escalation policies; optional `max_results` |
| `list_service` | List services; optional `max_results` |
| `list_team` | List teams; optional `max_results` |
| `list_user` | List users; optional `users` and `max_results` |
| `remove_user` | Remove required user IDs in `users`; honors dry run and preserves partial failure results |

## Built-in Processors

| Processor | Uses |
| --- | --- |
| `html_report` | General-purpose HTML report from completed results |
| `sarif_report` | SARIF 2.1.0 from task results containing `sarif_findings` |
| `inactive_account_html_report` | Account status from `inactive_account_report` results |
| `non_org_cloudtrail_html_report` | Non-organization CloudTrail inventory and cleanup results |
| `iam_users_report` | IAM activity, console access, and key age from `list_iam_user` |
| `r53_domain_billing_report` | Domain registrations, renewal settings, and billing from `list_route53_domain` |
| `s3_storage_report` | Storage Lens usage by organization and account from `list_storage_lens_usage` |
| `sso_permissions_report` | IAM Identity Center Permissions Explorer from `list_sso_permission_assignment` |
| `waf_dashboard` | Coverage across AWS WAF and Cloudflare using AWS resource inventory, Cloudflare zones, DNS, and WAF rulesets from the same run |

Run a processor against a completed results directory with
`anvil results --results-dir ... --processor ...`. For target-local reports,
configure `post_run` on the target. See the [CLI reference](cli.md#processors),
[extension best practices](extension-best-practices.md#build-a-processor), and
[Hearth publishing guide](hearth.md).
