# Active agent claims

One file per agent that is working in this folder right now. Git ignores every file here except this README, so a claim is visible at once to every agent sharing the working directory and is never committed. Rules: `AGENTS.md`, section *Several agents at once*.

File name: `$BB_THREAD_ID.md` in bb, otherwise `AGENT-TIMESTAMP.md`. Content:

```
agent: claude-code (model)
task: one line
paths: apps/mobile/src/app/, docs/developer-guide.md
since: 2026-11-15T17:20Z
```

Delete your file after your commit is pushed. A claim whose thread is no longer active is stale: tell Juraj instead of deleting it.
