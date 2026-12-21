---
title: Berserker Keybindings
description: "Keyboard shortcuts for the Berserker desktop shell on Berserk Arch's i3, Hyprland and XFCE editions, and which keys each edition keeps."
---

These are the keys of [Berserker](/wiki/desktop/berserker), the desktop shell of the i3, Hyprland and XFCE editions. Window and workspace keys belong to the window manager: see the [i3wm](/wiki/keyboard-shortcuts/i3wm-keybinds) and [Hyprland](/wiki/keyboard-shortcuts/hyprland-keybinds) pages, and XFCE's **Settings > Window Manager > Keyboard**.

:::note
Change any of these in Berserker's **Settings > Binds**.
:::

## Shell

| Shortcut | Action |
|----------|--------|
| `Super` (tap) | Launcher |
| `Super + D` | Dashboard |
| `Super + S` | Tools (screenshots, Lens, recording, OCR, …) |
| `Super + Shift + S` | Region screenshot |
| `Super + Shift + A` | Lens: search a screen region with Google Lens |
| `Super + Shift + V` | Clipboard history |
| `Super + .` | Emoji picker |
| `Super + ,` | Wallpapers |
| `Super + T` | tmux sessions |
| `Super + N` | Notes |
| `Super + Tab` | Workspace overview |
| `Super + L` | Lock screen |
| `Super + Backspace` | Power menu |
| `Super + Shift + C` | Settings |
| `Super + Shift + B` | Show or hide the bar |
| `Super + Alt + B` | Restart the shell |
| `Super + Ctrl + Alt + B` | Quit the shell |
| Volume, brightness and media keys | Handled by the shell, with an on-screen popup |

:::caution
Lens uploads the region you pick to uguu.se, a temporary file host, so that Google can fetch it. Don't use it on anything private.
:::

## Keys the editions keep

A key your window manager's config already binds always wins, and Berserker leaves it out. On the stock Berserk Arch configs, that leaves these Berserker actions without a key until you give them free ones in **Settings > Binds**:

| Edition | Keys the edition keeps | Reach these from the bar or dashboard instead |
|---------|------------------------|-----------------------------------------------|
| i3 | `Super + Tab`, `Super + L`, `Super + Shift + C` | Overview, lock screen, settings |
| Hyprland | `Super + Tab`, `Super + L`, `Super + S`, `Super + Shift + S`, media keys | Overview, lock screen, tools, region screenshot |
| XFCE | brightness keys | Nothing: Berserker gets every key in the table above |

On XFCE, the brightness keys stay with XFCE's power manager, Berserker locks the screen through `xflock4`, and its shortcuts appear in XFCE's own **Application Shortcuts** list. On i3, `Super + Shift + X` locks the screen through Berserker. On Hyprland, the edition binds the volume, brightness and media keys itself, and volume changes still show Berserker's popup.
