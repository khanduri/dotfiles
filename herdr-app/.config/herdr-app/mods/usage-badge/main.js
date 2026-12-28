// A small floating pill with Claude subscription usage (5-hour and weekly
// limits) and how many agents are blocked waiting for you. The Dock icon shows
// both: "⚠2 52%" when agents are blocked, else the 5-hour amount left.
// Alerts: a macOS notification when an agent blocks while Herdr isn't the
// active app (Herdr's own sound and toast cover the rest), and a warning when
// the 5-hour limit drops to 30% and 10% left.
// Opened from the palette ("Show Claude usage"); it reopens itself as a kept
// window, so it comes back on every start until its x is clicked.
// Data: ~/.cache/claude-usage/usage.json, written by the Claude Code status line
// script (dotfiles: claude/.claude/statusline-command.sh) after each reply.
import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { home, readTextFile, setBadge, theme, props, openOverlay, closeOverlay, agents, run, exec, notify, playSound, window } from "herdr";

const WINDOW_KEY = "usage-badge";
const WINDOWS = [["five_hour", "5h"], ["seven_day", "wk"]];
const LOW_USAGE_STEPS = [10, 30];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function usageDir() {
  return `${home()}/.cache/claude-usage`;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function resetLabel(epochSeconds, withDay) {
  const d = new Date(epochSeconds * 1000);
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return withDay ? `${WEEKDAYS[d.getDay()]} ${time}` : time;
}

function agoLabel(epochSeconds) {
  const minutes = Math.max(0, Math.round((Date.now() / 1000 - epochSeconds) / 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.round(minutes / 60)}h ago`;
}

// A window whose reset time has passed no longer describes the account, so drop it.
function liveWindows(usage) {
  const now = Date.now() / 1000;
  return WINDOWS.flatMap(([key, label]) => {
    const w = usage?.[key];
    if (!w || typeof w.used_percentage !== "number") return [];
    if (typeof w.resets_at === "number" && w.resets_at <= now) return [];
    const left = Math.max(0, Math.round(100 - w.used_percentage));
    return [{ key, label, left, used: 100 - left, resets_at: w.resets_at }];
  });
}

// Notification Center keeps these, so they are still there in the morning.
// Title and body go in as arguments, never into the script text.
function systemNotify(title, body) {
  exec("osascript", [
    "-e", "on run argv",
    "-e", "display notification (item 2 of argv) with title (item 1 of argv)",
    "-e", "end run",
    title, body,
  ]).catch(err => console.warn(`usage-badge: notification failed: ${err}`));
}

function levelColor(t, left) {
  if (left <= 10) return t.ansi1;
  if (left <= 30) return t.ansi3;
  return t.ansi2;
}

export default class UsageBadge extends View {
  init(_props, cx) {
    // Opened by mod.open (a one-off overlay): hand over to a kept window and close.
    if (props()?.window !== true) {
      this.launcher = true;
      openOverlay({ mod: WINDOW_KEY, props: { window: true }, kind: "window", key: WINDOW_KEY, keep: true, frame: "none" });
      const own = props()?.overlay;
      if (own) closeOverlay(own);
      return;
    }
    this.usage = null;
    this.blockedSeen = new Set(agents().filter(a => a.status === "blocked").map(a => a.address));
    this.lowWarned = new Map();
    this.text = null;
    this.load(cx);
    // Reading the tiny file on a timer is cheaper and steadier than folder
    // events. Badge and alerts run here, not in render: redraws can pause
    // while the window is hidden, which is when they matter most.
    cx.timer.every(3_000, cx => this.load(cx));
    // Reset times pass and "updated" ages without a file change.
    cx.timer.every(60_000, cx => cx.notify());
  }

  async load(cx) {
    const text = await readTextFile(`${usageDir()}/usage.json`);
    if (text !== this.text) {
      this.text = text;
      let usage = null;
      if (text) {
        try {
          usage = JSON.parse(text);
        } catch (err) {
          console.warn(`usage-badge: unreadable usage.json: ${err}`);
        }
      }
      this.usage = usage;
      cx.notify();
    }
    this.tick();
  }

  tick() {
    const windows = liveWindows(this.usage);
    const blocked = agents().filter(a => a.status === "blocked");
    this.updateBadge(windows, blocked);
    this.alertBlocked(blocked);
    this.alertLowUsage(windows);
  }

  updateBadge(windows, blocked) {
    const five = windows.find(w => w.key === "five_hour");
    const parts = [];
    if (blocked.length) parts.push(`⚠${blocked.length}`);
    if (five) parts.push(`${five.left}%`);
    // Set every tick, not only on change: another copy closing or Herdr
    // restarting its Dock tile can clear it, and this puts it back.
    setBadge(parts.length ? parts.join(" ") : null);
  }

  pill(t, w) {
    const color = levelColor(t, w.left);
    const reset = typeof w.resets_at === "number" ? `↻ ${resetLabel(w.resets_at, w.key === "seven_day")}` : "";
    return h_flex().h(20).px(7).gap(6).items_center().rounded(5).bg(color + "2e").border(1).border_color(color + "66")
      .child(div().font_semibold().text_color(color).child(`${w.label} ${w.left}% left`))
      .when(Boolean(reset), el => el.child(div().text_color(t.muted).child(reset)));
  }

  alertBlocked(blocked) {
    const now = new Set(blocked.map(a => a.address));
    const fresh = blocked.filter(a => !this.blockedSeen.has(a.address));
    this.blockedSeen = now;
    if (!fresh.length || window()?.active) return;
    for (const a of fresh) {
      const where = [a.space_name, a.tab_name].filter(Boolean).join(" / ");
      systemNotify("Agent needs you", where ? `${where}: ${a.title || a.app || "agent"}` : a.title || a.app || "agent");
    }
  }

  // Once per 5-hour window and step, so a reply at 29% then 28% warns once.
  alertLowUsage(windows) {
    const five = windows.find(w => w.key === "five_hour");
    if (!five) return;
    const step = LOW_USAGE_STEPS.find(limit => five.left <= limit);
    if (step === undefined) return;
    const warned = this.lowWarned.get(five.resets_at);
    if (warned !== undefined && warned <= step) return;
    this.lowWarned.set(five.resets_at, step);
    const reset = typeof five.resets_at === "number" ? `, resets ${resetLabel(five.resets_at, false)}` : "";
    const body = `${five.left}% of the 5-hour limit left${reset}`;
    notify({ title: "Claude usage low", body, level: step <= 10 ? "error" : "warning" });
    playSound("blocked");
    systemNotify("Claude usage low", body);
  }

  // Oldest first: the agent that has waited longest is the one to answer.
  blockedChip(t, blocked) {
    const first = [...blocked].sort((a, b) => (a.since ?? 0) - (b.since ?? 0))[0];
    return div().id("usage-badge-blocked").h(20).px(7).flex().items_center().rounded(5).cursor_pointer()
      .bg(t.blocked + "2e").border(1).border_color(t.blocked + "66").font_semibold().text_color(t.blocked)
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click(() => run("agent.focus", { terminal: first.address }))
      .child(`${blocked.length} ${blocked.length === 1 ? "needs" : "need"} you`);
  }

  closeButton(t) {
    return div().id("usage-badge-close").px(4).text_color(t.dim).hover(s => s.text_color(t.foreground))
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .cursor_pointer().on_click(() => {
        // Cleared here, not in close(): reopening replaces this copy, and the
        // old copy closing must not wipe the new copy's badge.
        setBadge(null);
        const own = props()?.overlay;
        if (own) closeOverlay(own);
      })
      .child("×");
  }

  render() {
    if (this.launcher) return div();
    const t = theme();
    const windows = liveWindows(this.usage);
    const blocked = agents().filter(a => a.status === "blocked");
    const bar = h_flex().h(30).pl(10).pr(4).gap(8).items_center().rounded(8).bg(t.popover).border(1).border_color(t.border).text_size(11.5)
      .child(div().text_color(t.dim).child("Claude"));
    const body = windows.length
      ? windows.reduce((el, w) => el.child(this.pill(t, w)), bar)
        .when(typeof this.usage?.updated_at === "number", el => el.child(div().text_color(t.dim).child(agoLabel(this.usage.updated_at))))
      : bar.child(div().text_color(t.dim).child("no usage yet"));
    return body
      .when(blocked.length > 0, el => el.child(this.blockedChip(t, blocked)))
      .child(this.closeButton(t));
  }
}
