# Running benchmarks

## Check a build against the latest release

1. Use a dedicated AWS account with stable test inventory. Follow the [Anvil setup guide](https://github.com/JSChronicles/anvil/tree/main/benchmarks) to configure the read-only AWS role and the three environment secrets in `aws-benchmarks`.
2. Open [AWS benchmarks](https://github.com/JSChronicles/anvil/actions/workflows/benchmark.yaml), select **Run workflow** and choose **main**.
3. Review timing changes in the job log or download the `aws-timings` artifact. Manual and nightly measurements expire after 30 days and leave the release chart unchanged.

!!! warning "Sensitive IAM data"
    Dry runs still read inline IAM policies. Keep raw results private. Only aggregate measurements belong in the [release history](https://github.com/JSChronicles/anvil/tree/main/benchmarks/data).

## Backfill the Python releases

On the Anvil main branch, manually run **Historical AWS benchmarks**. Download the `aws-python-history` artifact after all 28 versions from v0.30.0 through v0.45.0 pass. Extract the versioned JSON files into `benchmarks/python/` in Ops Foundry and review the resulting change. The site build combines those files with current Anvil history. It rejects duplicate releases.

## Refresh the local simulator

From the Anvil repository with the tagged commits available, use a fresh output directory for each full run. These commands use fixture credentials and a local HTTP server.

```sh
python -m benchmarks.backfill prepare build/legacy-bench
uv run --no-project --python 3.14 --with psutil==7.2.2 python -m benchmarks.simulate build/legacy-bench
```

To resume an interrupted run, repeat only the second command. Copy the completed `build/legacy-bench/simulator.json` into `docs/anvil/benchmarks/` in Ops Foundry. Keep the [methodology](methodology.md) and dashboard environment label in sync with the machine used.

## Run the offline checks

From an Anvil checkout, run the comparison and data validation tests without AWS credentials.

```sh
uv run pytest -o addopts= tests/benchmark/test_release_history.py
```

The [CLI benchmark flag](../cli.md) records timing details for a single workflow. The [release dashboard](index.md) compares repeated measurements across three execution modes.
