# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Status

This repository appears to be newly initialized or in early stages. At the time of this documentation, the repository contains:
- `.claude/settings.local.json` - Claude Code local settings with configured permissions

No source code, build configuration, tests, or documentation (README, etc.) currently exists.

## Current Configuration

The `.claude/settings.local.json` file has been configured to allow the following permissions without prompts:
- `WebSearch`
- `Bash(Get-ChildItem -Force -Recurse)`
- `Bash(Select-Object FullName)`

## Future Setup

When code is added to this repository, this file should be updated with:
- Build, lint, and test commands
- Architecture overview
- Development workflow instructions
- Any project-specific conventions

Refer to README.md (when created) and any configuration files (package.json, setup.py, Makefile, etc.) for up-to-date commands and conventions.
