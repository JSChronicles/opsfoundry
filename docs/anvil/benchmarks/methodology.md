# Benchmark methodology

The [dashboard](index.md) measures elapsed time from CLI launch to exit, including authentication, scheduling, SDK calls and result writes. Compilation and package installation happen before timing starts.

## Workloads

| Task | What it measures |
| --- | --- |
| `noop` | Regional session setup and dispatch across 17 regions. The task itself makes no regional API calls. |
| `count_vpc` | EC2 pagination across the same 17 regions. |
| `get_aws_inline_policies` | IAM user, role and group policy collection once per account. |

## CPU and memory

The benchmark measures the CLI and its worker processes. It excludes the monitoring process. Each metric has its own median after the warm-up.

- **Wall time** includes waiting for network requests. **CPU time** adds user and system CPU seconds across the process tree.
- **Average CPU utilization** divides CPU time by wall time for each run. One fully occupied core is 100%. Several active cores can exceed 100%.
- **Peak memory** is the largest observed sum of resident set sizes (RSS) in MiB. **Average memory** weights each sample by elapsed time. Sampling roughly every 25 ms can miss short spikes and summing RSS can count shared pages more than once.
- Ubuntu uses operating system CPU accounting for exited processes and workers they waited for. Windows simulator CPU totals use the last observed CPU time per process, so they can miss work between samples.

## Execution modes

Python uses the Python scheduler and tasks. Rust uses the native scheduler and tasks. Rust + Python uses the Rust AWS provider and Python workers. Benchmark-only aliases select the existing Python implementations.

For live AWS measurements, all modes use one AWS account and one Ubuntu runner. For each workload the runner warms up each mode once, rotates execution order and takes the median of five timed runs per mode. It discards the comparison if task results change, regions are missing or the wrong engine runs.

## Historical Python releases

The backfill replays 28 tagged releases from v0.30.0 through v0.45.0, including all patch releases. Each uses Python 3.14, its own locked dependencies and the original Python CLI. The live backfill reflects AWS conditions on the measurement date. Later releases use the native CLI even when selecting the Python engine, so startup costs can change at that transition.

## Local simulator

This view covers eight versions from v0.40.0 through v0.45.0. It measures the released Python CLI on Windows x64 with Python 3.14.3 and each tag's locked AWS dependencies. A loopback HTTP server answers signed AWS SDK calls using fixture credentials. The simulator returns 18 VPC pages across 17 regions and one inline policy each for a user, group and role. The noop workload exercises session setup without regional service requests.

Each version runs sequentially, with a separate process per invocation, one discarded warm-up and five timed samples per task. The median includes CLI startup and file writes. Network latency, actual AWS inventory and GitHub runner performance are outside this measurement. Small changes can reflect local machine load. Simulator results are excluded from live regression warnings.

## Reading the chart

The release workflow warns on increases of at least 10% in wall time, CPU time, peak memory or average memory against the latest recorded release. CPU utilization is informational. Repeat the measurement before attributing a slowdown to code. AWS latency, account inventory and runner load can change between runs. The history includes successful release measurements only.

[View the measurement code](https://github.com/JSChronicles/anvil/blob/main/benchmarks/metrics.py) · [Run the benchmarks](running.md)
