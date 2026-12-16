export const pullRequests = [
  {
    "id": 14362,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14362",
    "title": "Lock the PluginVC peer read VIO before sizing writes",
    "merged": "2026-12-15",
    "summary": "Sized Traffic Server writes under the read lock so a peer’s updated byte limit is respected. Verified in nine isolated tests."
  },
  {
    "id": 18,
    "repo": "reactpressjs/reactpress",
    "url": "https://github.com/reactpressjs/reactpress/pull/18",
    "title": "docs: correct Docker ports and startup instructions in both guides",
    "merged": "2026-12-15",
    "summary": "Corrected the nginx port, documented its override, and updated both quick starts to use Docker Compose."
  },
  {
    "id": 17,
    "repo": "reactpressjs/reactpress",
    "url": "https://github.com/reactpressjs/reactpress/pull/17",
    "title": "fix(ci): publish packages with the same Node 24 runtime as CI",
    "merged": "2026-12-14",
    "summary": "Aligned package publishing with the Node.js 24 runtime used by CI and desktop builds."
  },
  {
    "id": 78790,
    "repo": "apache/airflow",
    "url": "https://github.com/apache/airflow/pull/78790",
    "title": "Fix Amazon Verified Permissions schema links",
    "merged": "2026-12-12",
    "summary": "Corrected two policy-schema links in the AWS Auth Manager setup guide."
  },
  {
    "id": 78704,
    "repo": "apache/airflow",
    "url": "https://github.com/apache/airflow/pull/78704",
    "title": "Fix broken contributor setup links",
    "merged": "2026-12-11",
    "summary": "Repaired broken links in the Breeze setup and provider distribution documentation."
  },
  {
    "id": 14341,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14341",
    "title": "Document header_rewrite STATUS evaluation",
    "merged": "2026-12-11",
    "summary": "Clarified when the header rewrite plugin captures the response status used by later conditions."
  },
  {
    "id": 14321,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14321",
    "title": "Bind HWLOC affinity on the current thread",
    "merged": "2026-12-10",
    "summary": "Adjusted thread-affinity initialization so it binds the currently running event thread."
  },
  {
    "id": 14317,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14317",
    "title": "Document TCP_SWAPFAIL_MISS in log filters",
    "merged": "2026-12-08",
    "summary": "Documented the public TCP_SWAPFAIL_MISS alias used by cache log filters."
  },
  {
    "id": 14298,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14298",
    "title": "Clarify how to inspect reload status and logs",
    "merged": "2026-12-07",
    "summary": "Clarified that the reload status command reads an existing record and reports handler logs."
  },
  {
    "id": 14297,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14297",
    "title": "Fix configuration guide source references",
    "merged": "2026-12-07",
    "summary": "Updated configuration documentation links and corrected the restart enum name."
  },
  {
    "id": 78290,
    "repo": "apache/airflow",
    "url": "https://github.com/apache/airflow/pull/78290",
    "title": "Clarify Python defaults for Airflow images",
    "merged": "2026-12-06",
    "summary": "Distinguished the default Python version of the standard Airflow image from its CI smoke-test defaults."
  },
  {
    "id": 25983,
    "repo": "OpenAPITools/openapi-generator",
    "url": "https://github.com/OpenAPITools/openapi-generator/pull/25983",
    "title": "Remove obsolete Homebrew Java setup instructions",
    "merged": "2026-12-05",
    "summary": "Removed obsolete Java setup steps from the Homebrew installation guide."
  },
  {
    "id": 14284,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14284",
    "title": "Update Python packages in HTTP/3 build hints",
    "merged": "2026-12-07",
    "summary": "Updated the Python development package names in the BoringSSL and OpenSSL HTTP/3 build hints."
  },
  {
    "id": 15,
    "repo": "reactpressjs/reactpress",
    "url": "https://github.com/reactpressjs/reactpress/pull/15",
    "title": "fix(web): make article editor controls keyboard accessible",
    "merged": "2026-12-05",
    "summary": "Replaced click-only editor controls with native buttons, added accessible state, and wrote two Playwright tests."
  },
  {
    "id": 55,
    "repo": "Joshtri/chordcraft",
    "url": "https://github.com/Joshtri/chordcraft/pull/55",
    "title": "fix(core): recognize number-first section repeats",
    "merged": "2026-12-09",
    "summary": "Made section labels recognize both 2x and x2 repeat counts without confusing them with verse numbers."
  },
  {
    "id": 60,
    "repo": "reillywalter/win-dev-doctor",
    "url": "https://github.com/reillywalter/win-dev-doctor/pull/60",
    "title": "Add strict exit status to wdd check",
    "merged": "2026-12-04",
    "summary": "Added an optional strict exit status for CI while preserving both the text and JSON reports."
  },
  {
    "id": 254,
    "repo": "omarelshamy25x/shamy-arabic-nlp",
    "url": "https://github.com/omarelshamy25x/shamy-arabic-nlp/pull/254",
    "title": "Test default dialect classifier cache reuse",
    "merged": "2026-12-04",
    "summary": "Added test coverage for classifier cache reuse and the expected dialect labels."
  },
  {
    "id": 70,
    "repo": "Opening-Science/opentwin-synthea",
    "url": "https://github.com/Opening-Science/opentwin-synthea/pull/70",
    "title": "Handle doubled quotes in catalogue CSV fields",
    "merged": "2026-12-07",
    "summary": "Corrected CSV parsing for doubled quotes inside quoted catalogue fields and added regression coverage."
  },
  {
    "id": 25947,
    "repo": "OpenAPITools/openapi-generator",
    "url": "https://github.com/OpenAPITools/openapi-generator/pull/25947",
    "title": "Run php-nextgen serializer tests in CI",
    "merged": "2026-12-05",
    "summary": "Added a GitHub Actions job for 27 sample-client serializer tests across PHP 8.1–8.4."
  },
  {
    "id": 14227,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14227",
    "title": "Start AIO workers outside assertions",
    "merged": "2026-12-03",
    "summary": "Moved worker creation out of an assertion so AIO starts independently of assertion behavior."
  },
  {
    "id": 14226,
    "repo": "apache/trafficserver",
    "url": "https://github.com/apache/trafficserver/pull/14226",
    "title": "Fix MAKE_ACTION_RESULT macro precedence",
    "merged": "2026-12-03",
    "summary": "Corrected macro grouping and added regression coverage for compound expressions."
  }
];
