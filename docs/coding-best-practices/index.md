<div class="product-hero">
  <img src="../images/coding-best-practices.png" alt="Coding Best Practices logo">
  <div>
    <h1>Coding Best Practices</h1>
    <p>Reusable, provider-neutral skills for writing, reviewing, and maintaining code, infrastructure, and automation with AI coding agents.</p>
  </div>
</div>

The Coding Best Practices plugin keeps each skill in one canonical repository
and exposes the same guidance to Codex, the ChatGPT desktop app, Claude Code,
and agents that support the Agent Skills layout. Install the complete plugin or
adapt an individual skill at user or project scope.

[View the repository](https://github.com/JSChronicles/coding-best-practices){ .md-button .md-button--primary }
[Report an issue](https://github.com/JSChronicles/coding-best-practices/issues/new){ .md-button }

## Included Skills

!!! tip "Automatic routing"
    The [Coding Best Practices router](https://github.com/JSChronicles/coding-best-practices/tree/main/skills/coding-best-practices-router)
    handles ambiguous, repository-wide, and mixed-technology requests. It uses
    the files and scope of your request to select the relevant installed
    skills. For a request that clearly targets one technology, use its
    specialized skill directly.

<div class="skill-grid">
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/python-best-practices">Python</a></h3>
    <p>Python 3.14+, typing, project layout, CLIs, testing, and CI.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/powershell-best-practices">PowerShell</a></h3>
    <p>PowerShell 7.6+ functions and modules, error handling, Pester, and CI.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/terraform-best-practices">Terraform</a></h3>
    <p>Module design, provider and state management, validation, testing, and CI.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/github-actions-best-practices">GitHub Actions</a></h3>
    <p>Workflow design, permissions, OIDC, dependency pinning, rulesets, and release automation.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/go-best-practices">Go</a></h3>
    <p>Idiomatic packages and interfaces, errors, context, concurrency, and testing.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/rust-best-practices">Rust</a></h3>
    <p>Ownership and lifetimes, public APIs, Cargo, concurrency, testing, and unsafe code review.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/typescript-best-practices">TypeScript</a></h3>
    <p>Type design, runtime validation, async behavior, package structure, and CI.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/dockerfile-best-practices">Dockerfiles</a></h3>
    <p>Image stages, caching, base-image integrity, build secrets, and runtime validation.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/agent-skill-authoring-best-practices">Agent skill authoring</a></h3>
    <p>Skill activation, instruction design, references, validation, and evaluation.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/commit-message-writer">Commit messages</a></h3>
    <p>Conventional Commit titles, commit bodies, and grouping changes.</p>
  </article>
  <article class="skill-card">
    <h3><a href="https://github.com/JSChronicles/coding-best-practices/tree/main/skills/pull-request-description-writer">Pull request descriptions</a></h3>
    <p>Reviewer-focused summaries, validation, risks, and migration notes.</p>
  </article>
</div>

The canonical skill files live in the repository's [skills directory](https://github.com/JSChronicles/coding-best-practices/tree/main/skills).
The plugin manifests expose those same files across supported hosts.

## Install in Codex or the ChatGPT Desktop App

Open the plugin manager and add a marketplace with these values:

| Field | Value |
| --- | --- |
| Source | `JSChronicles/coding-best-practices` |
| Git ref | `main` |
| Sparse paths | Leave blank |

After adding the marketplace, open **Coding Best Practices** in the desktop
plugin manager or open `/plugins` in the Codex CLI. Install the plugin and start
a new chat.

Codex CLI users can add the same marketplace from a terminal:

```console
codex plugin marketplace add JSChronicles/coding-best-practices --ref main
```

Refresh configured marketplaces after publishing an update:

```console
codex plugin marketplace upgrade
```

## Install in Claude Code

Run these commands inside Claude Code:

```text
/plugin marketplace add JSChronicles/coding-best-practices
/plugin install coding-best-practices@coding-best-practices
```

Start a new Claude Code session after installation or an upgrade.

## Use with Other Agents

Agents that support the Agent Skills layout can install individual directories
from `skills/`. The exact installation location and update mechanism depend on
the agent. The skill instructions avoid product-specific language, which keeps
the core guidance portable even when a small host-specific manifest or adapter
is required.

## How the Skills Activate

Installing the plugin makes the skills available; it does not force every skill
into every prompt. The agent selects a skill when the request matches its scope,
such as reviewing Python, authoring a PowerShell module, or checking Terraform.
You can also name the desired skill explicitly in your request.

The plugin is MIT-licensed. See the [release notes](https://github.com/JSChronicles/coding-best-practices/releases) for version `0.9.0` and other releases.
