---
title: berserk — Package Manager
description: "berserk, the default package manager for Berserk Arch: install and update system packages, the AUR and your security tools."
---

`berserk` is the default package manager for Berserk Arch, pre-installed on every system. Its catalog installs, updates and removes offensive security tools from their original sources, so you always get the latest version: PyPI (through `pipx`), Go modules, crates.io, RubyGems, npm, GitHub releases, git repositories and the system package manager. It also runs a catalog of Docker containers for GUI tools and isolated environments.

It works on top of `pacman` rather than replacing it. Security tools that are better installed straight from upstream come from berserk's catalog, anything else comes from pacman's repos or the AUR, and `berserk update` updates all of it.

On Berserk Arch, `berserk` is ready to use out of the box.

## First steps

```bash
berserk doctor    # check the installer backends and set up PATH
berserk sync      # fetch the latest tool catalog
```

- **`berserk doctor`** checks that every backend is installed (`pipx`, `go`, `cargo`, `gem`, `npm`, `git`), installs `cargo-update` if it's missing, creates `/opt/berserk` for tools cloned from git, and adds the directories berserk installs into to your `PATH` in your shell's startup file (`.bashrc`, `.zshrc` or fish's `config.fish`). Open a new terminal afterwards.
- **`berserk sync`** clones the curated catalog from [github.com/berserkarch/berserk-repo](https://github.com/berserkarch/berserk-repo) into `/usr/share/berserk`, or pulls the latest changes if it's already there.

Then explore what's available:

```bash
berserk list          # every tool in the catalog
berserk list -p       # profiles, with how many tools each holds
berserk list -c       # categories
berserk list -d       # the Docker container catalog
berserk search bloodhound
```

:::note
Some installs need root (system packages, writing to `/usr/local/bin`, `berserk sync`). berserk asks for your `sudo` password once, before a batch of installs or updates starts, and keeps it until it's done, so a prompt never gets lost in the middle of the output.
:::

## Installing tools

Install tools by name. Aliases work too (`nxc` installs `netexec`):

```bash
berserk install nuclei
berserk install nuclei httpx ffuf      # several at once
```

Install a whole profile or category. `berserk list -p` and `berserk list -c` show what exists:

```bash
berserk install --profile ad-attacks
berserk install -c recon,web           # every tool tagged recon or web
berserk install --all                  # the entire catalog
```

Not sure what you're getting? Add `--dry-run` to see what would be installed without installing anything:

```bash
berserk install --profile ad-attacks --dry-run
```

### Compiling the newest code

Most compiled tools come from upstream's latest release. To get code that's newer than that, add `--source`, and berserk compiles upstream's newest commit instead:

```bash
berserk install --source ffuf
berserk install ffuf                   # back to the release
```

It works for tools whose catalog entry says how to compile them; `berserk search info <tool>` shows whether it does. berserk remembers your choice, and updates compile the tool again when there's a new commit.

### Tools that aren't in the catalog

`berserk install <name>` looks in the catalog first, then in pacman's repos, then in the AUR. AUR packages are uploaded by users and nobody reviews them, so berserk shows who maintains the package and always asks first, even with `--yes`. `paru` then shows you the build script and builds it as your user, never as root. Use `--no-aur` to leave the AUR out.

## Updating and removing

```bash
berserk update                         # full update: news, pacman, AUR, then your tools
berserk update --tools                 # only the catalog and the tools berserk installed
berserk update nuclei                  # one tool you have installed
berserk update --profile ad-attacks    # a profile
berserk update --backend cargo         # only one backend: pipx, cargo, gem, npm, go, git, binary or custom
berserk update --dry-run               # preview
```

A plain `berserk update` updates the whole system, in this order:

1. It shows Arch Linux and Berserk Arch news since the last update, and lets you stop there.
2. It runs `sudo pacman -Syu`. If that fails or you cancel it, the update stops.
3. It lists AUR updates and asks before building them with `paru`, even with `--yes`. `--no-aur` skips this step.
4. It updates the tool catalog, as `berserk sync` does.
5. It updates the tools berserk installed.

If step 2 brings a new version of berserk itself, that one does the last two steps.

`berserk update --tools` runs only the last two steps. The backends run side by side, with at most four updates at a time:

| Backend | What's updated |
|---|---|
| pipx | Everything from PyPI, with `pipx upgrade-all`. Tools from a git repo, when it has new commits |
| cargo | Everything cargo installed, with `cargo install-update -a` |
| gem | Each gem berserk installed |
| npm | Each npm tool berserk installed, in `~/.local` |
| go | Each Go tool berserk installed, with `go install <package>@latest` |
| git | Each repository berserk cloned, with `git pull --ff-only` |
| binary | Tools whose project has a new release |
| custom | Tools whose project has a new version. If their catalog entry doesn't say where to look, berserk lists them with the command that updates them |

When the catalog starts to install a tool another way, the next update installs it that way and removes the old copy.

:::note[Coming from berserk 0.5.0]
The first full update also reinstalls the tools you have once, to record exactly what's installed. npm tools move from `/usr` to `~/.local`.
:::

Remove tools, or preview a removal:

```bash
berserk remove nuclei
berserk remove nuclei httpx --dry-run
```

Update berserk itself:

```bash
berserk self-update
```

On Berserk Arch, berserk is a pacman package, so this offers to run a full system update (`sudo pacman -Syu`) and asks first. If you installed it with `make install` or `go install`, it downloads the latest release instead.

## The testing repo

New versions of Berserk Arch's own packages can go through an opt-in repo, `berserkarch-testing`, before they reach the stable repos. It's off by default.

:::caution
Packages in it can break your system. Turn it on only on a machine or VM you can afford to repair.
:::

```bash
berserk testing            # is it on or off?
berserk testing enable     # turn it on
sudo pacman -Syu           # then update to get its packages
berserk testing disable    # turn it off
```

After you turn it off, packages you got from it stay installed until the stable repos catch up. To go back to the stable versions right away, run `sudo pacman -Syuu`. It downgrades every package that's newer than its repo's version, not only the ones from testing, so read the list before you confirm.

## Searching and browsing

`berserk search` ranks matches across tool names, aliases, categories and descriptions, and also searches the Docker containers by name.

```bash
berserk search kerberos                # free-text search
berserk search -c recon                # filter by category
berserk search -p ad-attacks           # only tools in a profile
berserk search -b pipx                 # only tools from one installer
berserk search -i                      # only tools you've installed
berserk search --available             # only tools you haven't
berserk search web -n 10               # at most 10 results
berserk search info netexec            # the source, repo and installer of one tool
```

## Profiles and categories

**Profiles** are curated loadouts grouped by job, such as an AD-attacks kit or a web-testing set. A profile can include other profiles, so a big engagement profile can roll several smaller ones together. **Categories** are finer labels that tools are tagged with: `recon`, `ad`, `lateral-movement` and so on.

```bash
berserk list -p      # profiles, with member counts
berserk list -c      # categories
```

You can also define your own: see [Crafting your own toolkit](#crafting-your-own-toolkit).

## Docker containers

berserk ships a container catalog alongside the tools, so you can run a container without remembering its image name or flags:

```bash
berserk list -d                              # browse the container catalog
berserk run kali-cli                         # run it in this terminal
berserk run tor-browser -t                   # run it in a new kitty window
berserk run kali-cli -f "--rm --name k1"     # add extra flags to `docker run`
```

`berserk run` matches the name you give case-insensitively and by substring, and prefers an exact match. Folders mounted into a container under `~/berserk/` are created automatically before it starts, so data you save there persists between runs.

:::danger
`berserk --docker-clean` stops **all** running containers, removes **all** Docker images on the machine (not just berserk's), prunes Docker, and deletes `~/berserk/docker` and `~/berserk/containers`. Only run it when you mean to wipe Docker completely.
:::

## Crafting your own toolkit

The whole catalog is plain YAML, and you can add your own tools, profiles, categories and containers.

berserk reads its catalog from `/usr/share/berserk` (or the folder you pass with `--config <dir>`). It merges the `tools:`, `profiles:` and `categories:` sections of **every** `.yaml`/`.yml` file in that folder and its sub-folders, so the file names and layout are up to you. Docker containers are the exception: they live in the `containers/` folder.

:::tip[Keep your additions in your own files]
`/usr/share/berserk` is a git checkout that `berserk sync` updates with `git pull`. If you edit the files that ship with it, a later sync can fail on your changes. Put your entries in a **new** file instead, such as `/usr/share/berserk/local/my-tools.yaml` (it needs `sudo`, as the folder belongs to root). Or keep a full copy of the catalog somewhere you own and point berserk at it with `--config`.
:::

berserk checks the merged catalog every time it runs. A duplicate tool name or alias, a malformed entry, or a reference to a profile or category that isn't declared anywhere stops it with an error that names the file, so mistakes show up immediately.

### Your own profiles and categories

```yaml
profiles:
  - name: iot-assessment
    description: "IoT and firmware engagement loadout"

  - name: full-engagement
    description: "Everything I need on a red team op"
    includes: [ad-attacks, web, post-exploitation, credentials, recon]

categories:
  - name: iot
    description: "IoT and embedded device testing"
  - name: firmware
    description: "Firmware analysis and extraction"
```

`includes` pulls in every member of the listed profiles. Profiles and categories can also list pacman packages, without a tool entry for each: `packages: [smbclient, krb5]`. A package that already has a tool entry can't be in such a list.

Install your profile like any other:

```bash
berserk install --profile iot-assessment
```

### Your own tools

```yaml
tools:
  - name: mytool
    description: "Short description"
    installer: pipx
    repo: author/mytool
    category: [firmware, iot]
    profiles: [iot-assessment]

  - name: anothertool
    description: "Another tool"
    installer: cargo
    package: anothertool
    category: [recon]
    profiles: [iot-assessment]
    aliases: [at]
```

Every tool needs a `name` and an `installer`.

#### Installers

| Installer | Installs from | Needs |
|---|---|---|
| `pipx` | PyPI or a Python repo | `repo: author/project` or `package: pypi-name` |
| `go` | Go modules | `repo` or `package`, e.g. `repo: projectdiscovery/nuclei/v3/cmd/nuclei` |
| `cargo` | crates.io, or a git repo if you set `repo` | `package` (defaults to `name`) |
| `gem` | RubyGems | `package` (defaults to `name`) |
| `npm` | npm, into `~/.local` | `package` (defaults to `name`) |
| `binary` | The latest GitHub release | `repo: owner/repo` and `asset_pattern`, part of the file's name or, with a `*`, all of it: `frp_*_linux_amd64.tar.gz`. AppImages work too (see below) |
| `git` | A git repository, cloned to `/opt/berserk/<name>` | `repo: owner/repo` |
| `system` | pacman | `arch_package` (defaults to `name`) |
| `custom` | Your own shell commands | `steps: [cmd1, cmd2, ...]` |

#### Optional fields

| Field | Effect |
|---|---|
| `description` | The one-line description shown in `list` and `search` |
| `category` | Categories the tool belongs to (must be declared) |
| `profiles` | Profiles the tool belongs to (must be declared) |
| `aliases` | Other names it can be installed by |
| `depends` | pacman packages to install first: `depends: {arch: [openssl]}` |
| `bins` | The commands the tool installs. berserk checks that they're there after an install, and for `binary` they're what it takes from the archive |
| `env` | `binary` only: variables the tool always starts with (see below) |
| `vm_env` | `binary` only: variables it starts with in a virtual machine |
| `root` | `root: true` makes the commands in `bins` work with plain `sudo`, through links in `/usr/local/bin` |
| `source` | A second way to install the tool, by compiling it, for `berserk install --source` (see below) |
| `repo` | `custom` only: the GitHub project to check for new versions |
| `remove_steps` | Shell commands that undo a `custom` install |
| `python_version` | `pipx` only: the Python version to use. pipx downloads it if you don't have it |
| `branch` | `git`: the branch to clone (defaults to the repo's default). `custom`: follow this branch's commits instead of releases |
| `entry_scripts` | `git` only: scripts to turn into commands (see below) |
| `runtime` | `git` only, required with `entry_scripts`: currently `python` |
| `pip_deps` | `git` and `pipx`: extra pip packages, on top of the ones the tool asks for |

#### AppImages and variables

With `asset_pattern: "*.AppImage"`, berserk installs the AppImage as a command. The menu entry and icons that come inside it are installed too, and removed with the tool.

`env` and `vm_env` set variables for tools that need them. They work from the terminal and from the menu, and a variable you've set yourself wins:

```yaml
tools:
  - name: en-croissant
    installer: binary
    repo: franciscoBSalgueiro/en-croissant
    asset_pattern: "*_amd64.AppImage"
    bins: [en-croissant]
    depends:
      arch: [fuse3]              # most AppImages need it to start
    vm_env:
      WEBKIT_DISABLE_DMABUF_RENDERER: "1"
```

If you change the variables later, the next `berserk update` applies them without downloading the tool again.

#### Custom steps

All `steps` run in one bash, so variables and `cd` carry over from one to the next. The install stops at the first command that fails, also inside a pipe, and the error says which step it was. Use `|| true` for a command that may fail.

```yaml
tools:
  - name: my-internal-tool
    installer: custom
    repo: myorg/tool             # update it when this project has a new version
    steps:
      - dir=$(mktemp -d)
      - git clone --depth 1 https://github.com/myorg/tool "$dir"
      - make -C "$dir"
      - sudo install -m755 "$dir/tool" /usr/local/bin/tool
      - rm -rf "$dir"
    remove_steps:
      - sudo rm -f /usr/local/bin/tool
    bins: [tool]
```

Without `remove_steps`, `berserk remove` can only tell you which files to delete by hand.

#### Release or source

With a `source` block, a tool can come from its release or be compiled from the newest commit:

```yaml
tools:
  - name: ffuf
    installer: binary
    repo: ffuf/ffuf
    asset_pattern: "ffuf_*_linux_amd64.tar.gz"
    bins: [ffuf]
    source:
      installer: go
      package: github.com/ffuf/ffuf/v2@master
```

The block takes the same fields as an entry with that installer, which can be `go`, `cargo`, `git`, `pipx` or `custom`.

#### Python script repositories

Some tools are a repository of Python scripts rather than an installable package. For those, use the `git` installer with `entry_scripts` and `runtime: python`. berserk clones the repo, creates a virtual environment for it in `/opt/berserk/venvs/<name>`, installs its `requirements.txt` (plus any `pip_deps`), and gives each script its own command in `/opt/berserk/bin`, named after the script without `.py`:

```yaml
tools:
  - name: pkinittools
    installer: git
    repo: dirkjanm/PKINITtools
    entry_scripts: [gettgtpkinit.py, gets4uticket.py, getnthash.py]
    runtime: python
```

That gives you `gettgtpkinit`, `gets4uticket` and `getnthash` as commands. `berserk update pkinittools` pulls the repo and refreshes its dependencies, and `berserk remove pkinittools` deletes the clone, the virtual environment and the commands.

#### One example per installer

```yaml
tools:
  - name: mytool              # pipx: Python, from PyPI or a GitHub repo
    installer: pipx
    repo: author/mytool

  - name: gobin               # go: go install
    installer: go
    repo: author/gobin/cmd/gobin

  - name: rusttool            # cargo: a Rust crate
    installer: cargo
    package: rusttool

  - name: rubytool            # gem: a Ruby gem
    installer: gem
    package: rubytool
    aliases: [rt]

  - name: mytool-client       # binary: a release asset from GitHub
    installer: binary
    repo: author/mytool
    asset_pattern: mytool-client_linux

  - name: sharpcollection     # git: clone a repository
    installer: git
    repo: flangvik/SharpCollection

  - name: systool             # system: pacman
    installer: system
    arch_package: systool
```

### Your own containers

Add a YAML file under `containers/` in the catalog folder. Each file is a plain list of containers, and container names must be unique across all files:

```yaml
- name: my-kali
  description: "Custom Kali with my config baked in"
  category: ["linux-cli"]
  command: "docker pull myuser/kali-custom"
  run: "docker run -it --rm --network host -v ~/berserk/containers/kali:/root/data myuser/kali-custom /bin/bash"
  runtime_comments:
    - "Data persists at ~/berserk/containers/kali between sessions"
```

`command` fetches the image and `run` starts it. In `run`, `~` is expanded to your home folder, while variables like `$DISPLAY` or `$(pwd)` are left for the shell, so GUI containers can use your display. `-f` adds its flags right after `docker run`, so `run` needs to contain `docker run` for `-f` to work.

## Configuration

Your settings go in `~/.config/berserk/config.yaml`. Every key is optional: what you leave out comes from the catalog's own `/usr/share/berserk/config.yaml`, then from the defaults below. Don't edit the catalog's file, because that can keep `berserk sync` from updating it. With `--config <dir>`, only the `config.yaml` in that folder is used.

```yaml
github_token: ""            # default: ""
install_dir: /usr/local/bin # default: /usr/local/bin
parallel: false             # default: false
verbose: false              # default: false
docker_data_dir: ~/berserk  # default: ~/berserk
```

| Key | Effect |
|---|---|
| `github_token` | A GitHub personal access token for the `binary` installer, which raises GitHub's download rate limit from 60 to 5,000 requests an hour. The `GITHUB_TOKEN` environment variable overrides it. |
| `install_dir` | Where downloaded binaries go. berserk uses `sudo` when you can't write there yourself. |
| `parallel` | Install and update up to four tools at once. pacman, npm, gem and `custom` installs still run one at a time each. |
| `verbose` | Print each command before it runs. The output of the commands is always shown. |
| `docker_data_dir` | Where container data lives. `~/` means your home folder. `--docker-clean` deletes its `docker` and `containers` sub-folders. |

**Flags you can add to any command:**

```bash
berserk --config ~/my-catalog install netexec   # use another catalog folder
berserk -y install --profile recon              # don't stop at pacman confirmation prompts
NO_COLOR=1 berserk list                         # no colours
berserk --version                               # which berserk you're running
```

## How berserk tracks what's installed

Every successful install is recorded in `~/.local/state/berserk/installed.yaml` (or under `$XDG_STATE_HOME` if you set it). It has each tool's package name, commands and version, so berserk can still update or remove a tool after its catalog entry has changed. It's also how `list`, `search -i` and `search --available` know what you have, even for tools whose commands don't match their name: `impacket` installs `secretsdump.py` and friends, never an `impacket` command.

For tools you installed before berserk knew about them, it falls back to looking for the command on your `PATH`. Tools from the `git` installer have no such fallback, because a cloned repository puts nothing on `PATH`: a repository you cloned into `/opt/berserk` yourself won't count as installed until berserk installs it.

## Installing berserk on another system

berserk comes pre-installed on Berserk Arch. It also runs on Arch Linux and other Arch-based distros, but nowhere else: v0.2.7 was the last release for Kali, Parrot and Debian. Install its backends first:

```bash
sudo pacman -Syy rust cargo nodejs npm ruby git python-pipx go pkgconf openssl base-devel cmake make --noconfirm
```

**Then install berserk**, from source:

```bash
git clone https://github.com/thehackersbrain/berserk
cd berserk
make install      # installs the binary to /usr/local/bin
berserk sync      # fetches the catalog into /usr/share/berserk
```

Or with Go:

```bash
go install -v github.com/thehackersbrain/berserk@latest
berserk sync
```

Then run `berserk doctor` to finish setting up.
