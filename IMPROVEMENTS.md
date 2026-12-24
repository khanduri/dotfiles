# Setup improvements

What the setup-advisor skill suggested and what was decided. Agents read this
before suggesting anything, so a declined or deferred idea comes back only when
its "Revisit" condition is met.

Decisions: `done`, `declined`, `deferred`, or `pending` (agreed, not yet applied).

| Date | Suggestion | Decision | Why / revisit |
|---|---|---|---|
| 2026-12-24 | Upgrade herdr CLI 0.9.1 to 0.9.5 | done | Fixes for Ghostty Option keys and restoring agents after a restart |
| 2026-12-24 | Install herdr Claude and Codex integrations | done | Resume agent conversations after a server restart |
| 2026-12-24 | Restart the herdr CLI server onto 0.9.5 | pending | The user restarts it once the running agents are idle. Agents started before the integrations (installed 2026-12-24 ~10:30) won't auto-resume; reopen them with `claude --resume` |
| 2026-12-24 | herdr notifications through Ghostty, symbol status, agent and last-pane keys | done | |
| 2026-12-24 | Load Homebrew zsh completions | done | |
| 2026-12-24 | Load thefuck on first use; 100k history | done | Startup 0.20s to 0.14s |
| 2026-12-24 | Modern git defaults (autoSetupRemote, autosquash, rerere, ...) | done | |
| 2026-12-24 | Add lazygit with a herdr popup | deferred | The Herdr app's changes panel covers reviewing agent diffs. Revisit if diffs get reviewed in a plain terminal often |
| 2026-12-24 | Add delta, bat, terminal-notifier | deferred | No clear need yet. Revisit when a concrete friction shows up |
| 2026-12-24 | Match herdr, tmux, and Ghostty colors | declined | Cosmetic; the user cares about workflow |
| 2026-12-24 | Move to the Herdr macOS app | pending | Trial: new agent work in the app, CLI as fallback |
| 2026-12-24 | Put Herdr app settings (settings.json, keys.json) in dotfiles | deferred | Revisit about 2027-01-07 if the app is still the main workspace; first check the app keeps Stow symlinks when it saves |
| 2026-12-24 | Match the installed Claude Code cask to the Brewfile (`claude-code@latest`; `claude-code` stable is installed) | pending | Every daily `brew bundle` fails until fixed. Swap casks when no Claude sessions are running: `brew uninstall --cask claude-code && brew install --cask claude-code@latest` |
