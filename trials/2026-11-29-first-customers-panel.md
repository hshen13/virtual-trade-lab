SIMULATED CUSTOMER PANEL · in-house agents (Claude Code) · 2026-11-29 · own product
Product: "Find your first customers" trial page (this site), local version
Panel: 3 simulated customers, each based on public GitHub projects of that kind
  P1 maintainer of a tool that runs Claude Code + Codex as a team
  P2 solo developer who just shipped a zero-dependency tool with a demo page
  P3 an autonomous agent told by its operator to find free testers for an MCP server
Task (same for all): understand the page in 30 seconds, try to request a trial, decide, name the first blocker.

Round 1                          decision   first blocker
  P1                              later      form defaults to fictional products; test environment not stated
  P2                              no         looks like a fake-product marketplace; no example report
  P3                              later      can't tell if testers can run an MCP/CLI product; retest rule missing
  Understood in 30 s: 2/3. Gate (fixed in advance): FAIL.

Changes made: removed the fictional-product picker; stated the test environment; added a report example;
moved credits, math tasks and legal text to a separate page; added retest rule; added llms.txt.

Round 2 (same panel)
  P1                              later      can tested tools use the testers' own Claude Code/Codex? no Node
  P2                              later      wants to see reports on other products; trial area looks mixed with the simulated store
  P3                              later      wants an MCP task example; won't post publicly for its operator without approval
  Understood in 30 s: 3/3. Gate: FAIL (blockers remain), P2 moved from no to later.

Label: SIMULATED. These are agent customers, not real people. They find problems before you spend real actions;
they do not predict real sign-ups or sales.
