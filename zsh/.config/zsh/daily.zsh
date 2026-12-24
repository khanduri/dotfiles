# Offer the daily setup check at the first real prompt of the day, on Macs where
# `dotfiles-daily install` scheduled it. The check runs in the background; its
# dialog offers Run or Skip today. Set DOTFILES_DAILY=0 to silence it for a shell.
_dotfiles_daily_offer() {
  emulate -L zsh
  add-zsh-hook -d precmd _dotfiles_daily_offer
  [[ ${DOTFILES_DAILY:-1} != 0 && -t 0 && -t 1 ]] || return 0
  [[ -e $HOME/Library/LaunchAgents/dev.dotfiles.daily.plist ]] || return 0
  local command=${_DOTFILES_ZSH_DIR:+${_DOTFILES_ZSH_DIR:h}/doctor/.local/bin/dotfiles-daily}
  [[ -x $command ]] || command=${commands[dotfiles-daily]:-}
  [[ -n $command ]] || return 0
  # A day starts at 4:00, matching dotfiles-daily; skip the process when already handled.
  zmodload -F zsh/datetime b:strftime p:EPOCHSECONDS
  local day stamp=${XDG_STATE_HOME:-$HOME/.local/state}/dotfiles-daily/day
  strftime -s day %F $(( EPOCHSECONDS - 4 * 3600 ))
  [[ -r $stamp && $(<$stamp) == "$day "* ]] && return 0
  "$command" offer >/dev/null 2>&1 &!
}

if [[ -o interactive && -z ${ZSH_EXECUTION_STRING:-} ]]; then
  autoload -Uz add-zsh-hook
  add-zsh-hook precmd _dotfiles_daily_offer
fi
