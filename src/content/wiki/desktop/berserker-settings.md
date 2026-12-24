---
title: Customising Berserker
description: "Berserker's settings, presets, wallpapers, files and commands, running it on your own i3 or Hyprland config, and how the i3, Hyprland and XFCE versions differ."
---

Everything in Berserker is set from its **Settings** window, per user. You never need to edit files by hand.

## Settings

Open Settings with `Super + Shift + C`, from the dashboard, or with:

```sh
berserker run config
```

:::note
On the i3 edition, `Super + Shift + C` reloads i3, so open Settings from the dashboard instead (or give it another key in **Settings > Binds**).
:::

A few panels worth knowing:

- **Binds**: every Berserker shortcut. Keys your window manager already uses are marked here and left out.
- **Compositor** (Hyprland): gaps, borders, rounding and blur. On i3 the window look comes from the edition's config.
- **OCR**: the languages used to read text off the screen. English comes with Berserker. Spanish is switched on here but needs `tesseract-data-spa`; install other `tesseract-data-*` packages for more languages.

## Presets

Two presets ship with the shell:

- **Berserker Default**: a solid bar and dock at the bottom, a 24-hour clock, square screen corners and the Tokyo Night colours.
- **Liquid Glass**.

You start on Berserker Default. The shipped presets themselves never change under your hands: the first time you change a setting they hold, Berserker creates a preset of your own, such as "Berserker Default (Custom)", and saves every later change into it. Go back to a shipped preset whenever you like; yours stays in the list.

While you're on a shipped preset and haven't changed anything, you get its updates. Your own presets stay the way you made them.

Wallpaper folders and scaling aren't part of a preset.

Apply or list presets from a terminal too:

```sh
berserker preset -l              # list them
berserker preset "Liquid Glass"  # apply one
```

## Hack mode

Hack mode makes the shell lighter, so more of the machine is left for your tools. It turns off the shell's shadows and most of its animations, and the bar's gauges update every 5 seconds instead of 2. On Hyprland it also turns off window animations, blur, shadows and transparency; gaps and rounding stay.

It's on by default in virtual machines and off on hardware. Switch it with its button in the dashboard's quick controls, or from a terminal or a key binding; your choice is remembered:

```sh
berserker run hackmode
```

## Wallpapers and colours

Pick wallpapers from the dashboard's **Wallpapers** tab (`Super + ,`), one per monitor if you like. The colour scheme can follow the wallpaper (generated with `matugen`), or come from a colour preset.

From a terminal:

```sh
berserker wallpaper ~/Pictures/wall.png
berserker wallpaper ~/Pictures/wall.png -monitor HDMI-A-1
```

Add `-scheme <name>` to pick the colour scheme instead of the one taken from the image.

On i3 the wallpaper is set with `feh` (fill, center, scale or tile). On Hyprland it's set with `awww`, which also plays animated GIFs; with `feh`, a GIF shows only its first frame.

## Idle and lock

When you're away, Berserker dims the screen, then locks it, turns the screen off and finally suspends. It also locks before suspending and when you close a laptop lid. Turn on **caffeine** in the dashboard to pause all of it, for example during a long download or a presentation.

- **i3**: the lock screen is `i3lock-color`, styled from your theme colours, with a solid background and no blur so it's instant in virtual machines. `Super + Shift + X` locks too.
- **Hyprland**: Berserker draws its own lock screen. You don't need `hyprlock` or `hypridle`.

## Where things live

Everything is per user, in the standard XDG folders:

| Path | Holds |
|------|-------|
| `~/.config/berserker/` | Your settings, and the generated binds file for i3 or Hyprland |
| `~/.local/share/berserker/` | Data such as clipboard history |
| `~/.local/share/berserker-notes/` | Notes |
| `~/.local/state/berserker/` | Session state, such as the current wallpaper |
| `~/.cache/berserker/` | Generated colours and window previews |
| `~/Pictures/screenshot/` | Screenshots |

## The `berserker` command

| Command | Does |
|---------|------|
| `berserker` | Start the shell (once per session) |
| `berserker run <part>` | Open a part of the shell: `launcher`, `dashboard`, `tools`, `screenshot`, `lens`, `clipboard`, `emoji`, `wallpapers`, `tmux`, `notes`, `overview`, `powermenu`, `config`, … |
| `berserker toggle bar` | Show or hide the bar |
| `berserker lock` | Lock the screen |
| `berserker reload` / `berserker quit` | Restart / stop the shell |
| `berserker screen on` / `off` | Turn the screens on or off |
| `berserker brightness 40` / `+5` / `-5` | Set or change the brightness, with the popup |
| `berserker wallpaper <file>` | Set the wallpaper (see above) |
| `berserker preset [-l \| "Name"]` | List or apply a preset |
| `berserker install [i3 \| hyprland \| xfce]` | Add Berserker's binds file to your window manager's config; on XFCE, take the XFCE panel out of your session (`remove` undoes it) |
| `berserker suspend` | Suspend |

`berserker --help` has the full list. `berserker run` is also how you bind Berserker actions to keys in another window manager.

## Running it on your own config

On a stock Berserk Arch i3 or Hyprland edition there's nothing to do. If you use your own window manager config, or run the `berserker` package on another Arch-based system, add Berserker yourself. Install it with the tools for your session: `sudo pacman -S berserker-x11` (i3, XFCE and other X11 window managers) or `sudo pacman -S berserker-wayland` (Hyprland); each pulls in `berserker` itself.

### i3

Add these two lines to `~/.config/i3/config`:

```
exec --no-startup-id berserker
include /usr/share/berserker/assets/i3/berserker.conf
```

The first starts the shell, and the second loads the shortcuts you set in **Settings > Binds** (Berserker rewrites that file and reloads i3 when you change them). `berserker install i3` adds the include for you, but not the `exec` line.

### Hyprland

Start `berserker` from your Hyprland config, then run:

```sh
berserker install hyprland
```

It adds the line that loads `~/.config/berserker/hyprland.lua` (Berserker's shortcuts, and the look from **Settings > Compositor**) to the end of `~/.config/hypr/hyprland.lua`. By hand, the line is:

```lua
pcall(dofile, (os.getenv("XDG_CONFIG_HOME") or (os.getenv("HOME") .. "/.config")) .. "/berserker/hyprland.lua")
```

`berserker remove hyprland` takes it out again.

### Either way

:::caution
Don't also start another bar, notification daemon (dunst, mako), clipboard manager (`cliphist`), locker (`xss-lock`, `hyprlock`, `hypridle`) or wallpaper setter at login. Berserker does all of these, and two of them fight.
:::

On other X11 window managers, start `berserker` from their autostart and bind `berserker run <part>` with their own key syntax or `sxhkd`. Hyprland is the only supported Wayland compositor.

## i3, Hyprland and XFCE, side by side

The features are the same everywhere; the tools behind them differ. XFCE works like i3 except where XFCE has a tool of its own:

| Feature | i3 (X11) | Hyprland (Wayland) | XFCE (X11) |
|---------|----------|--------------------|------------|
| Screenshots, Lens, OCR, QR | `maim` | `grim` | `maim` |
| Clipboard history | `xclip`, `clipnotify` | `wl-clipboard` | `xclip`, `clipnotify` |
| Typing emoji | `xdotool` | `wtype` | `xdotool` |
| Wallpaper | `feh` | `awww` (plays GIFs too) | XFCE's desktop (`xfdesktop`) |
| Night light | `gammastep` | `hyprsunset` | `gammastep` |
| Colour picker | `xcolor` | `hyprpicker` | `xcolor` |
| Lock screen | `i3lock-color` | Berserker's own | XFCE's (`xflock4`) |
| Idle, screen off, sleep | Berserker | Berserker | XFCE's power manager and screensaver |
| Window look (gaps, borders, rounding, blur) | the i3 edition's config | **Settings > Compositor** | XFCE's window manager settings |

On i3, the workspace overview shows a snapshot of each window from the last time it was on screen; windows you haven't looked at yet show their app icon.

:::note
Google Lens search uploads the screen region you pick to uguu.se, a temporary file host, so Google can fetch it. Don't use it on anything private.
:::
