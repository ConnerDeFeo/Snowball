# One-time build of the EDINET filing index: python -m japan.backfill --years 5
# Safe to rerun; it resumes from the last day saved.
import argparse
import logging
from datetime import timedelta

from japan import index

DEFAULT_YEARS = 5


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
    parser = argparse.ArgumentParser()
    parser.add_argument("--years", type=int, default=DEFAULT_YEARS)
    years = parser.parse_args().years

    data = index.load()
    if data is None:
        start = index.today() - timedelta(days=365 * years)
        data = {"synced_through": start.isoformat(), "filings": []}
    data = index.sync(data)
    logging.info("done: %d filings through %s", len(data["filings"]), data["synced_through"])


if __name__ == "__main__":
    main()
