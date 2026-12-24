# Toxicity Trends

[Open Toxicity Trends](https://coolcode.ca/toxicitytrends/)

<!-- coolcode:guide -->
Pick a province and switch from opioids to stimulants to see which outcomes are reported. Compare the same quarter in prior years, then look up Langley in the separate B.C. paramedic call series.
<!-- /coolcode:guide -->

## Data and interpretation

The [PHAC technical notes](https://health-infobase.canada.ca/substance-related-harms/opioids-stimulants/technical-notes) detail coverage and breaks. Each source contributes distinct events. The four most recent death quarters can change. Comparisons are absolute count differences. Crude rates use the published population denominator per 100,000. The [paramedic PDF](https://www.bcehs.ca/about-site/Documents/Card-23-Top-Communities-2025-public.pdf) covers possible overdose or poisoning calls across substances.

Selections run locally. Public selection links include an edition digest in the fragment. No login or personal details are needed. CoolCode's standard site metrics remain enabled. Source links open the publisher's site.

## Expand or customize

Install Poppler (pdftotext). In settings.json change community to another exact name such as Burnaby. Replace bc with the new annual report link after checking the reporting years, split names and totals. The collector validates every column against the provincial total. New PHAC regions and periods populate automatically. Review dropped cells before accepting a schema change.

Install Python 3.12, curl and Node 24. From the repository root run the following commands. The offline build uses only the committed public data.

```sh
python3 -m pip install -r requirements.txt
python3 scripts/refresh.py
python3 -m unittest discover -s tests
node --test tests/*.test.mjs
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Inspect the public data and screenshots. Commit configuration, code and web/data together to main. The Pages workflow tests and deploys dist. Exclude build products. The refresh workflow runs weekly and also accepts manual dispatch. A change creates a normalized edition under web/data/archive. The index keeps the capture time and SHA-256 of each edition and a separate successful-check time. Unchanged checks leave earlier editions intact. Earlier observations in the first capture describe the history available from the publisher on that day.

For changes to scope, update tool.json, this guide and the [CoolCode registrations](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).
