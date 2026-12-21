# Running benchmarks

## Check a build against the latest release

1. Use a dedicated AWS account with stable test inventory. Follow the [Anvil setup guide](https://github.com/JSChronicles/anvil/tree/main/benchmarks) to configure the read-only AWS role and the three environment secrets in `aws-benchmarks`.
2. Open [AWS benchmarks](https://github.com/JSChronicles/anvil/actions/workflows/benchmark.yaml), select **Run workflow** and choose **main**.
3. Review timing changes in the job log or download the `aws-timings` artifact. Manual and nightly measurements expire after 30 days and leave the release chart unchanged.

!!! warning "Sensitive IAM data"
    Dry runs still read inline IAM policies. Keep raw results private. Only aggregate measurements belong in the [release history](https://github.com/JSChronicles/anvil/tree/main/benchmarks/data).

## Run the offline checks

From an Anvil checkout, run the comparison and data validation tests without AWS credentials.

```sh
uv run pytest -o addopts= tests/benchmark/test_release_history.py
```

The [CLI benchmark flag](../cli.md) records timing details for a single workflow. The [release dashboard](index.md) compares repeated measurements across three execution modes.
