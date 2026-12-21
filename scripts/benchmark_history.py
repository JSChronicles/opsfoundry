"""Assemble the public chart data without running code from the Anvil checkout."""

import json
import math
import re
import sys
from datetime import date
from pathlib import Path

TASKS = {"noop", "count_vpc", "get_aws_inline_policies"}
MODES = {"rust", "python", "mixed"}


def valid(record: dict, version: str) -> bool:
    return (
        set(record) == {"version", "sha", "date", "regions", "repeats", "seconds"}
        and re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", version) is not None
        and record["version"] == version
        and re.fullmatch("[a-f0-9]{40}", record["sha"]) is not None
        and date.fromisoformat(record["date"]).isoformat() == record["date"]
        and record["regions"] == 17
        and record["repeats"] == 5
        and set(record["seconds"]) == TASKS
        and all(
            set(row) == MODES
            and all(
                type(t) in (float, int) and math.isfinite(t) and t > 0
                for t in row.values()
            )
            for row in record["seconds"].values()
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
    return sorted(records, key=lambda r: tuple(map(int, r["version"][1:].split("."))))


if __name__ == "__main__":
    history = collect(Path(sys.argv[1]))
    output = Path(sys.argv[2])
    output.write_text(json.dumps(history) + "\n", encoding="utf-8")
    print(f"Prepared {len(history)} benchmark releases")
