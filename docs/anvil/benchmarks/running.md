# Running benchmarks

## Check a build against the latest release

1. Use a dedicated AWS account with stable test inventory. Follow the [Anvil setup guide](https://github.com/JSChronicles/anvil/tree/main/benchmarks) to configure the read-only AWS role and the three environment secrets in `aws-benchmarks`.
2. Open [AWS benchmarks](https://github.com/JSChronicles/anvil/actions/workflows/benchmark.yaml), select **Run workflow** and choose **main**.
3. Review timing changes in the job log or download the `aws-timings` artifact. Manual and nightly measurements expire after 30 days and leave the release chart unchanged.

!!! warning "Sensitive IAM data"
    Dry runs still read inline IAM policies. Keep raw results private. Only aggregate measurements belong in the [release history](https://github.com/JSChronicles/anvil/tree/main/benchmarks/data).

## Backfill the Python releases

On the Anvil main branch, manually run **Historical AWS benchmarks**. Download the `aws-python-history` artifact after all 28 versions from v0.30.0 through v0.45.0 pass. Extract the versioned JSON files into `benchmarks/python/` in Ops Foundry and review the resulting change. The site build combines those files with current Anvil history. It rejects duplicate releases.

The [GitHub runner backfill](https://github.com/JSChronicles/anvil/actions/runs/50728180484) covers all 28 releases. The workstation series covers the same 28 releases from v0.30.0 through v0.45.0. Store its aggregate records in `docs/anvil/benchmarks/local-aws.json` with the `local-aws` source marker. Keep local results out of `benchmarks/python/`.

## Run the offline checks

From an Anvil checkout, run the comparison and data validation tests without AWS credentials.

```sh
uv run pytest -o addopts= tests/benchmark/test_release_history.py
```

The [CLI benchmark flag](../cli.md) records timing details for a single workflow. The [release dashboard](index.md) compares repeated measurements across three execution modes.
