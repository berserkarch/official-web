---
title: The DWM edition
description: "How Berserk Arch's DWM edition is put together, building your own dwm, and changing the bar, picom, dunst and rofi menus without losing updates."
---

The DWM edition is a minimal X11 desktop: [dwm](https://dwm.suckless.org/) with Berserk Arch's patches, the **dwmbar** status bar and the **rofi** menus. It comes from the `berserk-config-dwm` package (0.2.0 or newer), with the menus in `berserk-rofi`. Unlike the i3, Hyprland and XFCE editions, it doesn't use [Berserker](/wiki/desktop/berserker).

For the shortcuts, see [DWM keybindings](/wiki/keyboard-shortcuts/dwm-keybinds).

## How it's put together

| Piece | Default | Yours wins if it exists |
|---|---|---|
| dwm | `/usr/bin/bdwm` | `~/.local/bin/bdwm` |
| Status bar | `/usr/share/berserkarch/dwm/dwmbar/bar.sh` | `~/.config/dwmbar/bar.sh` |
| Compositor (picom) | `/usr/share/berserkarch/dwm/picom.conf` | `~/.config/picom/picom.conf` or `~/.config/picom.conf` |
| Notifications (dunst) | `/etc/dunst/dunstrc.d/50-berserkarch.conf` | `~/.config/dunst/dunstrc` |
| Wallpaper | the Berserk Arch wallpaper | `~/.fehbg` |
| Rofi menus | `/usr/share/berserkarch/rofi/` | the same path under `~/.config/rofi/` |

The defaults are read in place, so package updates reach you. A file of your own takes over from the default, and package updates never touch it. Delete yours to go back to the default.

The session is started by `/usr/share/berserkarch/scripts/launch-dwm`. Its comment at the top lists all of this too.

## Building your own dwm

dwm has no config file: its keybinds, colours, layouts and rules are compiled in. The package ships dwm built, plus its full source, so you can build your own copy:

```sh
sudo pacman -S --needed base-devel
cp -r /usr/share/berserkarch/dwm/src ~/.config/dwm
cd ~/.config/dwm
$EDITOR config.def.h
make PREFIX="$HOME/.local" install
```

This installs `~/.local/bin/bdwm`. Log out and back in, and the session runs your build instead of the packaged one.

- **Changing it again:** edit `config.def.h`, then `rm -f config.h && make PREFIX="$HOME/.local" install`. `config.h` is only made from `config.def.h` when it's missing.
- **Colour themes:** pick one from `themes/` in `config.def.h`. The bar's matching themes are in `dwmbar/bar_themes/`.
- **Restarting dwm** (`Super + Shift + R`) picks up a new build without logging out.
- **Going back to the packaged dwm:** delete `~/.local/bin/bdwm`.

Your copy doesn't get the package's updates. To see what changed, compare your folder with `/usr/share/berserkarch/dwm/src`.

## Changing the bar, picom, dunst or rofi

Copy the default to the path in the table and edit your copy:

```sh
cp -r /usr/share/berserkarch/dwm/dwmbar ~/.config/                       # bar
mkdir -p ~/.config/picom && cp /usr/share/berserkarch/dwm/picom.conf ~/.config/picom/
mkdir -p ~/.config/dunst && cp /etc/dunst/dunstrc.d/50-berserkarch.conf ~/.config/dunst/dunstrc
cp -r /usr/share/berserkarch/rofi ~/.config/                             # rofi menus
```

For dunst, you can also keep the defaults and override only a few settings, in your own `~/.config/dunst/dunstrc.d/*.conf` drop-in next to a `dunstrc`.

Commands of your own to run at login go in `~/.xprofile`, which SDDM runs before the session starts.

## Upgrading from 0.1.x

Before 0.2.0, dwm was compiled during installation into `/usr/local/bin/bdwm`, and the bar, picom, dunst and rofi configs were copied into each new home. Updates never reached them. The upgrade fixes that:

- The old `/usr/local/bin/bdwm` and its build files are removed. If you had edited the `config.h` in `/usr/share/berserkarch/dwm`, it's saved to `/etc/berserkarch/dwm-config.h.old` so you can build your own dwm from it.
- At your next DWM login, the config copies in your home that are still exactly as shipped are removed, so the defaults apply. The same goes for `~/.config/rofi` the next time you open a menu. Files you changed are left alone and keep taking over.
- The old `~/.xprofile`, which started the bar, picom and the rest, is removed if you never changed it. That now happens in `launch-dwm`. If you did change it, it stays, and nothing gets started twice.
