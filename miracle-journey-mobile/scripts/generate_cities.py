#!/usr/bin/env python3
"""
Generate local city JSON chunks from GeoNames 'cities5000' or 'allCountries' datasets.

Usage:
  python scripts/generate_cities.py path/to/cities5000.txt output_dir

- Input format (tab-separated): http://download.geonames.org/export/dump/readme.txt
- We keep: name, country code, admin1, latitude, longitude
- Output: src/data/cities-by-letter/cities-a.json ... cities-z.json, cities-other.json

Note: This script requires no network calls; provide the input file locally.
"""

import csv
import json
import os
import sys
import unicodedata
from collections import defaultdict

FIELDS = [
    "geonameid",  # 0
    "name",  # 1
    "asciiname",  # 2
    "alternatenames",  # 3
    "latitude",  # 4
    "longitude",  # 5
    "feature class",  # 6
    "feature code",  # 7
    "country code",  # 8
    "cc2",  # 9
    "admin1 code",  # 10
    "admin2 code",  # 11
    "admin3 code",  # 12
    "admin4 code",  # 13
    "population",  # 14
    "elevation",  # 15
    "dem",  # 16
    "timezone",  # 17
    "modification date",  # 18
]


def normalize(s: str) -> str:
    return (
        unicodedata.normalize("NFD", s)
        .encode("ascii", "ignore")
        .decode("ascii")
        .strip()
    )


def main():
    if len(sys.argv) < 3:
        print("Usage: python scripts/generate_cities.py <input_tsv> <output_dir>")
        sys.exit(1)
    input_path = sys.argv[1]
    output_dir = sys.argv[2]

    out_chunks_dir = os.path.join(output_dir, "src", "data", "cities-by-letter")
    os.makedirs(out_chunks_dir, exist_ok=True)

    buckets = defaultdict(list)

    with open(input_path, "r", encoding="utf-8") as f:
        reader = csv.reader(f, delimiter="\t")
        for row in reader:
            if not row or len(row) < 19:
                continue
            feature_class = row[6]
            feature_code = row[7]
            if feature_class != "P":  # Only populated places
                continue
            # You can further filter by feature_code if needed
            name = row[1] or row[2]
            country = row[8]
            admin1 = row[10]
            try:
                lat = float(row[4])
                lon = float(row[5])
            except ValueError:
                continue
            record = {
                "name": name,
                "country": country,
                "admin1": admin1 or None,
                "lat": lat,
                "lon": lon,
            }
            key = name[:1].lower()
            if not ("a" <= key <= "z"):
                key = "other"
            buckets[key].append(record)

    # Write chunks
    for key, items in buckets.items():
        out_path = os.path.join(out_chunks_dir, f"cities-{key}.json")
        with open(out_path, "w", encoding="utf-8") as out:
            json.dump(items, out, ensure_ascii=False)
        print(f"Wrote {len(items)} cities to {out_path}")


if __name__ == "__main__":
    main()
