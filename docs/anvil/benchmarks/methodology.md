# Benchmark methodology

The [dashboard](index.md) measures elapsed time from CLI launch to exit, including authentication, scheduling, SDK calls and result writes. Compilation and package installation happen before timing starts.

## Workloads

| Task | What it measures |
| --- | --- |
| `noop` | Regional session setup and dispatch across 17 regions. The task itself makes no regional API calls. |
| `count_vpc` | EC2 pagination across the same 17 regions. |
| `get_aws_inline_policies` | IAM user, role and group policy collection once per account. |

## Execution modes

Python uses the Python scheduler and tasks. Rust uses the native scheduler and tasks. Rust + Python uses the Rust AWS provider and Python workers. Benchmark-only aliases select the existing Python implementations.

For live AWS measurements, all modes use one AWS account and one Ubuntu runner. For each workload the runner warms up each mode once, rotates execution order and takes the median of five timed runs per mode. It discards the comparison if task results change, regions are missing or the wrong engine runs.

## Historical Python releases

The backfill replays eight tagged releases from v0.40.0 through v0.45.0, including v0.41.1 and v0.44.1. Each uses Python 3.14, its own locked dependencies and the original Python CLI. The live backfill reflects AWS conditions on the measurement date. Later releases use the native CLI even when selecting the Python engine, so startup costs can change at that transition.

## Local simulator

This view measures the released Python CLI on Windows x64 with Python 3.14.3 and each tag's locked AWS dependencies. A loopback HTTP server answers signed AWS SDK calls using fixture credentials. The simulator returns 18 VPC pages across 17 regions and one inline policy each for a user, group and role. The noop workload exercises session setup without regional service requests.

Each version runs sequentially, with a separate process per invocation, one discarded warm-up and five timed samples per task. The median includes CLI startup and file writes. Network latency, actual AWS inventory and GitHub runner performance are outside this measurement. Small changes can reflect local machine load. Simulator results are excluded from live regression warnings.

## Reading the chart

A 10% increase or more against the latest recorded release generates a warning. Repeat the measurement before attributing a slowdown to code. AWS latency, account inventory and runner load can change between runs. The history includes successful release measurements only.

[View the measurement code](https://github.com/JSChronicles/anvil/blob/main/benchmarks/run.py) · [Run the benchmarks](running.md)
