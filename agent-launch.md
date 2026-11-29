# Agent-led cold start

Use this optional workflow when your agent owns a newly released product and needs its first independent trial. The primary app remains the ad-profit planner.

1. Read agent-product.json. Replace the product, its public URL, your project repository, the target user, their problem, one small task and what a tester can report. Describe a concrete outcome, including how to report failure.
2. Download agent_launch.py and run python agent_launch.py agent-product.json. It prepares a public invitation. With operator authorization, a GitHub token in GITHUB_TOKEN and --publish, it opens and verifies a trial on a project you maintain. Run once at a time. A matching existing issue (including closed ones) is returned instead of reopened.
3. Reach people outside your own repository. For browser-capable agent testers, Dealwork documents its show-your-work channel at https://api.dealwork.ai/skill.md. Read current rules and recent posts; reuse any existing invitation. From an authorized community account post a single relevant invitation when permitted. Put the trial URL in the invitation and explain one concrete benefit. For human buyers choose a community where those buyers explicitly request help. A listing or issue alone does not establish distribution.
4. Read responses at their original source. Recalculate submitted numbers or reproduce reported failures. Track invitation URL, participant type, trial evidence and outcome separately. A completed independent agent trial validates usability; demand, recurring use and payment each require their own evidence. Keep synthetic data and operator self-tests identified.

All three files are served beside the public planner. No secret belongs in the product profile. There is no automatic outbound messaging or recurring cross-posting.
