---
title: Berserker
description: "Berserker, the default desktop shell of Berserk Arch's i3 and Hyprland editions: bar, dock, launcher, dashboard, notifications, lock screen and more."
---

Berserker is the desktop shell of Berserk Arch. It's the bar, the dock, the app launcher, the dashboard, notifications, clipboard history, the volume and brightness popups, the lock screen and idle handling, all in one.

It ships by default with both tiling editions:

- **i3** (X11), through `berserk-config-i3wm`
- **Hyprland** (Wayland), through `berserk-config-hyprland` 0.3.0 or newer

Pick either one in the installer and Berserker is your desktop from the first login, with nothing to set up. The two look and behave the same: same presets, same shortcuts, same settings.

:::note
The other desktop editions (XFCE, KDE Plasma, GNOME and DWM) keep their own panels and don't use Berserker.
:::

## What it gives you

- **Bar**: workspaces, open windows, the system tray, CPU, RAM and storage gauges, battery, network addresses (ethernet, Wi-Fi, VPN and Docker; click one to copy it), package updates, and a clock with the weather.
- **Dock** with your pinned and open apps.
- **Launcher** with tabs for apps, clipboard history (with pins and aliases), emoji, tmux sessions and notes.
- **Dashboard**: quick controls, Wi-Fi and Bluetooth panels, audio (with EasyEffects presets), a system monitor, wallpapers, notes and settings.
- **Notifications**, with a history you can scroll back through.
- **On-screen popups** for volume and brightness, and media controls.
- **Lock screen and idle handling**: dims, locks, turns the screen off and suspends when you're away, and locks before suspending or when you close the lid. **Caffeine** pauses all of it.
- **Workspace overview** with window previews.
- **Tools menu**: region screenshots, Google Lens search, screen recording, OCR (copy text out of the screen), QR code reading, a colour picker and a webcam mirror.
- **Wallpapers** per monitor, with the colour scheme taken from the wallpaper or from a colour preset.
- **Night light**, power profiles (with `power-profiles-daemon` installed) and game mode.
- **Package updates** in the bar, for the repos and the AUR (through `yay` or `paru`), with the list in a popup and an **Update in terminal** button.

### The tray

New tray icons start in the overflow arrow at the end of the bar, so the bar stays tidy. Drag an icon onto the bar to pin it there.

## The first few keys

| Shortcut | Opens |
|----------|-------|
| `Super` (tap) | Launcher |
| `Super + D` | Dashboard |
| `Super + Shift + V` | Clipboard history |
| `Super + Shift + C` | Settings (i3: open it from the dashboard) |
| `Super + Backspace` | Power menu |

The full list, and which keys each edition keeps for itself, is on [Berserker keybindings](/wiki/keyboard-shortcuts/berserker-keybinds).

## How it's built

Berserker is a [Quickshell](https://quickshell.org) shell. The `berserker` command only starts Quickshell and passes commands to it, and every feature wraps a standard tool (`feh` or `awww` for wallpapers, `maim` or `grim` for screenshots, `xclip` or `wl-clipboard` for the clipboard, and so on) instead of reimplementing it. There's no background daemon, and every dependency comes from the official Arch repos.

Source code: [github.com/berserkarch/berserker](https://github.com/berserkarch/berserker) (AGPL-3.0).

## Getting it

### New installs

Choose **i3** or **Hyprland** on the installer's desktop step. Both editions pull in Berserker and start it at login. See [Installing the system](/wiki/installation/install).

### Existing installs

Install the edition you want. It depends on Berserker, so that comes along:

```sh
sudo pacman -S berserk-config-i3wm       # i3
sudo pacman -S berserk-config-hyprland   # Hyprland
```

- **i3**: your `~/.config/i3/config` is a single `include` of the shared defaults, with room for your own settings below it. Keep that include line, so package upgrades keep reaching you.
- **Hyprland**: your own settings go in `~/.config/hypr/hyprland.lua`, below its `require` line, and win over the defaults.

:::tip[Coming from waybar and dunst]
Upgrading `berserk-config-hyprland` from a version before 0.3.0 switches the Hyprland edition from waybar, dunst and cliphist to Berserker at your next login. Your old waybar and dunst configs stay in your home folder, but they're no longer started.
:::

To run Berserker on a config of your own instead, see [Customising Berserker](/wiki/desktop/berserker-settings#running-it-on-your-own-config).

## Updating

Berserker updates with the rest of the system:

```sh
sudo pacman -Syu
```

Upgrades change the shell's code and presets, never your settings.

## Troubleshooting

**Two bars, or every notification shows twice.** Something else is still starting at login. Berserker is the bar, notification daemon, clipboard manager, locker and wallpaper setter, so don't also start waybar, polybar, dunst, mako, `cliphist`, `xss-lock`, `hyprlock`, `hypridle` or another wallpaper tool. Two of them fight.

**A shortcut does nothing.** Your window manager probably binds that key already. The window manager's key always wins, and Berserker leaves it out. Open **Settings > Binds**, where those keys are marked, and give the action a free key. You can also open most things from the bar or the dashboard.

**The shell froze or looks wrong.** Restart it with `Super + Alt + B`, or run:

```sh
berserker reload
```

If it isn't running at all, start it with `berserker`. Starting it twice is harmless: the second one exits.

**The weather shows the wrong place.** Berserker finds you by IP address. Set `weather.location` in Settings to a city name or to `lat,lon`.

**Screen recording uses a lot of CPU.** Recording encodes on the GPU through VA-API, which needs your GPU's video driver: `intel-media-driver` for recent Intel, `libva-mesa-driver` for AMD. Without one it falls back to the CPU, which works but costs more.

:::note
Video wallpapers and desktop icons aren't supported.
:::
