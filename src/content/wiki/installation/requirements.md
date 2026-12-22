---
title: System Requirements
description: "What you need before installing Berserk Arch on a virtual machine or bare metal."
---

The installation requirements for **Berserk Arch** will vary depending on what you would like to install and your setup. For system requirements:

- **Processor:** any 64-bit x86 CPU.
- **Without a desktop** (a terminal-only system): about 5 GiB installed. Give it at least `2` GB of RAM and `15` GB of disk space.
- **With a desktop:** about 9 GiB installed. Give it at least `4` GB of RAM and `30` GB of disk space.
    - For heavy tools such as Burp Suite, large scans or containers, use `8` GB of RAM or more.
- **In a virtual machine**, [falconia](/wiki/installation/install/) recommends a desktop that suits the VM's memory and graphics.

## Installation Prerequisites

This guide also assumes the following when installing Berserk Arch:

- Using the amd64 installer image.
- CD/DVD drive / USB boot support.
- Single disk to install to.
- Connected to a network (with DHCP & DNS enabled) which has outbound Internet access.