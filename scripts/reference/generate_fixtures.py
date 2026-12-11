"""Regenerate packages/jalali-dates/tests/fixtures/*.json from two independent Python libraries.

These fixtures are *reference data* for the converter tests, produced by code
that shares nothing with packages/jalali-dates/src/jalali.ts:

  * jdatetime   (https://github.com/slashmili/python-jalali)
  * convertdate (https://github.com/fitnr/convertdate)

Usage (from the repo root):
    python3 -m venv .venv-ref && .venv-ref/bin/pip install jdatetime convertdate
    .venv-ref/bin/python scripts/reference/generate_fixtures.py
"""
import datetime
import json
import pathlib

import jdatetime
from convertdate import persian

OUT = pathlib.Path(__file__).resolve().parents[2] / "packages" / "jalali-dates" / "tests" / "fixtures"
OUT.mkdir(parents=True, exist_ok=True)

years = []
for jy in range(1200, 1601):
    g1 = jdatetime.date(jy, 1, 1).togregorian()
    c1 = persian.to_gregorian(jy, 1, 1)
    years.append({
        "jy": jy,
        "jdatetime": {"leap": jdatetime.date(jy, 1, 1).isleap(), "nowruz": g1.isoformat()},
        "convertdate": {"leap": bool(persian.leap(jy)), "nowruz": "%04d-%02d-%02d" % c1},
    })
(OUT / "reference-years.json").write_text(json.dumps({
    "generator": "scripts/reference/generate_fixtures.py",
    "jdatetime": jdatetime.__VERSION__,
    "years": years,
}, indent=1) + "\n")

# Every 17th day from 1900-01-01 to 2100-12-31 (17 is coprime with 7, 30, 31
# and 365, so the samples drift across every month position and weekday).
samples = []
d = datetime.date(1900, 1, 1)
end = datetime.date(2100, 12, 31)
while d <= end:
    j = jdatetime.date.fromgregorian(date=d)
    samples.append([d.isoformat(), "%04d-%02d-%02d" % (j.year, j.month, j.day)])
    d += datetime.timedelta(days=17)
(OUT / "jdatetime-samples.json").write_text(json.dumps({
    "generator": "scripts/reference/generate_fixtures.py",
    "jdatetime": jdatetime.__VERSION__,
    "samples": samples,
}) + "\n")
print(len(years), "years,", len(samples), "samples")
