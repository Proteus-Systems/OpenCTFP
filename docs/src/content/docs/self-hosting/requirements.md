---
title: Requirements
description: What you need before installing OpenCTFP, including hardware, software and network access.
sidebar:
  order: 1
---

This guide is for anyone who plans to self-host OpenCTFP. It covers the hardware, software and network requirements for hosting the platform on your own device.

OpenCTFP is in early alpha and isn't suitable for running events yet. Check [Project status](/getting-started/project-status/) for more information and to see what’s included in the current version.

## Host

The device you use to host OpenCTFP must be 64-bit (amd64/arm64). A Linux-based operating system is recommended.

## Software

OpenCTFP runs on [Docker](https://docs.docker.com/get-docker/) with Compose v2.

:::caution

Running OpenCTFP with Podman is untested. If you use Podman please understand that OpenCTFP may not function correctly.

:::

## Size :badge[Provisional]

The default cap is 80 instances x 256MB of RAM, so up to 20GB of RAM for instances alone, if each one uses a single container. We suggest 24GB of RAM minimum when using default values. This will be confirmed with load testing before v1.0.0.

:::note

Instances aren’t built yet, so OpenCTFP needs far fewer resources currently.

:::

## Network

Port 80 must be free on the device for players to access. Players must be able to reach the host across the network.

## Name

You need a domain or local DNS pointed at the host’s IP address. Players will need to type this to access the platform, e.g. `ctf.example.com`.

## Security

OpenCTFP needs to access Docker to start players’ instances. This access is equivalent to root on the host device. For this reason, the platform should be hosted on a dedicated device or VM so it doesn’t share a machine with anything important.
