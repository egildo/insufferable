// Reads wpt.fyi's latest runs of the back-forward cache focus test. No browser, no local page.
// Seen both ways: Firefox is expected to fail where Chrome and Safari pass.
const test = '/html/browsers/browsing-the-web/back-forward-cache/focus.html'
const want = { chrome: 'PASS', edge: 'PASS', firefox: 'FAIL', safari: 'PASS' }
const get = async (url) => (await fetch(url)).json()
for (const channel of ['stable', 'experimental']) {
  for (const run of await get(`https://wpt.fyi/api/runs?labels=master,${channel}&max-count=1`)) {
    const report = await get(run.raw_results_url)
    const got = report.results.find((r) => r.test === test)?.subtests[0]
    console.log(run.browser_name, run.browser_version, run.time_start.slice(0, 10), got?.status, got?.message ?? '')
    if (got?.status !== want[run.browser_name]) process.exitCode = 1
  }
}
