"""Assemble the public chart data without running code from the Anvil checkout."""

import json
import math
import re
import sys
from datetime import date
from pathlib import Path

TASKS = {"noop", "count_vpc", "get_aws_inline_policies"}
MODES = {"rust", "python", "mixed"}
LEGACY = {
    "v0.30.0",
    "v0.30.1",
    "v0.31.0",
    "v0.32.0",
    "v0.33.0",
    "v0.33.1",
    "v0.33.2",
    "v0.33.3",
    "v0.33.4",
    "v0.34.0",
    "v0.35.0",
    "v0.35.1",
    "v0.36.0",
    "v0.36.1",
    "v0.37.0",
    "v0.37.1",
    "v0.38.0",
    "v0.38.1",
    "v0.39.0",
    "v0.39.1",
    "v0.40.0",
    "v0.41.0",
    "v0.41.1",
    "v0.42.0",
    "v0.43.0",
    "v0.44.0",
    "v0.44.1",
    "v0.45.0",
}
ARCHIVE = Path(__file__).resolve().parents[1] / "benchmarks" / "python"


METRICS = {"seconds", "cpu_seconds", "cpu_percent", "peak_rss_mib", "avg_rss_mib"}


def valid(record: dict, version: str) -> bool:
    base = {"version", "sha", "date", "regions", "repeats"}
    metrics = set(record) - base
    return (
        base <= record.keys()
        and metrics in ({"seconds"}, METRICS)
        and re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", version) is not None
        and record["version"] == version
        and re.fullmatch("[a-f0-9]{40}", record["sha"]) is not None
        and date.fromisoformat(record["date"]).isoformat() == record["date"]
        and record["regions"] == 17
        and record["repeats"] == 5
        and all(set(record[metric]) == TASKS for metric in metrics)
        and all(
            set(row) == ({"python"} if version in LEGACY else MODES)
            and all(
                type(t) in (float, int) and math.isfinite(t) and t > 0
                for t in row.values()
            )
            for metric in metrics
            for row in record[metric].values()
        )
    )


def collect(directory: Path) -> list[dict]:
    records = []
    for file in directory.glob("*.json"):
        if file.is_symlink() or not file.is_file():
            raise ValueError(f"Unexpected benchmark file: {file.name}")
        record = json.loads(file.read_text(encoding="utf-8"))
        if not valid(record, file.stem):
            raise ValueError(f"Invalid benchmark record: {file.name}")
        records.append(record)
    return records


def validate_local(path: Path) -> None:
    rows = json.loads(path.read_text(encoding="utf-8"))
    versions = sorted(LEGACY, key=lambda v: tuple(map(int, v[1:].split("."))))
    for row, version in zip(rows, versions, strict=True):
        if (
            row.pop("source", None) != "local-aws"
            or not valid(row, version)
            or not METRICS <= row.keys()
        ):
            raise ValueError(f"Invalid workstation measurement for {version}")


if __name__ == "__main__":
    dashboard = ARCHIVE.parents[1] / "docs/anvil/benchmarks"
    validate_local(dashboard / "local-aws.json")
    history = collect(ARCHIVE)
    current = collect(Path(sys.argv[1]))
    if any(row["version"] not in LEGACY for row in history):
        raise ValueError("Only pre-Rust measurements belong in the local archive")
    if {row["version"] for row in current} & {row["version"] for row in history}:
        raise ValueError("Duplicate release across benchmark sources")
    history.extend(current)
    history.sort(key=lambda row: tuple(map(int, row["version"][1:].split("."))))
    output = Path(sys.argv[2])
    output.write_text(json.dumps(history) + "\n", encoding="utf-8")
    print(f"Prepared {len(history)} benchmark releases")
