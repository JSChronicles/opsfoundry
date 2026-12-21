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

All modes use one AWS account and one Ubuntu runner. For each workload the runner warms up each mode once, rotates execution order and takes the median of five timed runs per mode. It discards the comparison if task results change, regions are missing or the wrong engine runs.

## Reading the chart

A 10% increase or more against the latest recorded release generates a warning. Repeat the measurement before attributing a slowdown to code. AWS latency, account inventory and runner load can change between runs. The history includes successful release measurements only.

[View the measurement code](https://github.com/JSChronicles/anvil/blob/main/benchmarks/run.py) · [Run the benchmarks](running.md)
