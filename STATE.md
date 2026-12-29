# Dotfiles: where we are (2026-12-28)

Handoff for any session in this repo.

## Goal

One shared, Stow-managed setup for zsh, Neovim, git, Ghostty, Herdr (CLI and macOS app), Claude Code and Codex, kept healthy by `dotfiles-doctor` and improved a little at a time by the setup-advisor skill.

## Now

- `dotfiles-doctor`: 0 failed checks. zsh starts in 0.16s.
- Trialing the Herdr macOS app for new agent work; the herdr CLI is the fallback.
- Uncommitted changes from earlier work: `agents/.config/agents/common.md`, `claude/.claude/statusline-command.sh`, `git/.gitconfig`, the video-to-context script.

## Next

- About 2027-01-07: decide whether Herdr app settings move into dotfiles (see IMPROVEMENTS.md).
- Go through the three storyai workflow suggestions logged on 2026-12-28.

## Waiting on the owner

- Swap the Claude Code cask while no Claude sessions are open: `brew uninstall --cask claude-code && brew install --cask claude-code@latest`. Until then the daily `brew bundle` fails.

## Pointers

- `IMPROVEMENTS.md`: every suggestion and its decision.
- `NOTES.md`: conventions. `README.md`: install and update.
- `dotfiles-daily facts` / `dotfiles-daily report`: health and the daily report.
