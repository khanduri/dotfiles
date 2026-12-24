---
name: setup-advisor
description: Use when the user asks to review, audit, or improve their dev setup or dotfiles, when dotfiles-daily asks for the daily setup report, when the user says "apply suggestion N" from a setup report, or when friction with their own tooling shows up mid-task, such as slow shell startup, a missing completion or tool, a repeated manual step, a config error, or a stale tool like a herdr server running an old binary.
---

# Setup Advisor

Improves the user's workstation a little at a time. The user cares about
workflow, not looks, and expects you to make tool choices yourself and to
raise improvements without being asked.

## Where things live

- **Dotfiles repo:** the checkout that contains `IMPROVEMENTS.md`, normally
  `~/projects/dotfiles`. `NOTES.md` holds its conventions.
- **`IMPROVEMENTS.md`:** every past suggestion and its decision. Read it first.
  A `declined` idea never returns unless the user reopens it. A `deferred` idea
  returns only once its revisit condition is met. A `pending` idea is agreed,
  so remind the user what is still blocking it.
- **`dotfiles-daily facts`:** doctor results, shell startup time, tool versions,
  herdr server state. **`dotfiles-daily report`:** the latest daily report.

## What earns a suggestion

A suggestion must remove friction the user actually hits, or unlock something
for how they work: several coding agents (Claude Code, Codex) running in herdr
or the Herdr app, plus git, zsh, Neovim and Ghostty. Look for:

- **Tools upgraded today.** Read their release notes (`gh release view <tag> -R
  <owner/repo>`, or `brew info`) for features that fit the user's current config.
- **Doctor failures, stale servers, and startup regressions** in the facts.
- **Friction seen in the current session.**

Each suggestion states what changes, why it helps this user, its cost (time,
risk, what looks or behaves differently), and how to undo it.

## Daily mode

`dotfiles-daily` runs you headless. You can read files but not edit them or ask
questions. The script already prints the sync results above your text. Reply
with exactly this markdown and nothing else:

```markdown
**Today:** <one sentence: all good, or the single most important thing>

## Needs attention
- <a failure, or a pending item that is blocking something; omit this section when there are none>

## Suggestions
1. **<short title>.** <Why it helps this user.> Cost: <...>. Undo: <...>.

To act on one, open Claude in the dotfiles repo and say "apply suggestion 1 from today's setup report".
```

List up to three suggestions, best first. With none, write "Nothing new today."
in place of the list and drop the closing line. Health checks that passed,
version lists and sync lines never appear in your reply.

## Interactive mode

1. Read `IMPROVEMENTS.md`, run `dotfiles-daily facts`, and for "apply suggestion
   N" read `dotfiles-daily report`.
2. Propose up to three suggestions in the daily format. Pick tools and settings
   yourself; ask only for approval.
3. After approval, follow the repo's conventions: a failing check in `tests/`
   before the change where one fits, NOTES.md updated, one commit per change,
   tests passing.
4. Record every decision in `IMPROVEMENTS.md`: date, suggestion, `done` /
   `declined` / `deferred` / `pending`, and the reason or revisit condition.

## Mid-task friction

When you notice setup friction while doing other work, finish the user's task
first. Then add one sentence at the end naming the improvement, and offer to
record it in `IMPROVEMENTS.md`.
