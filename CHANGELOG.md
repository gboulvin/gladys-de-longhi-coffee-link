# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- First version of the De'Longhi Coffee Link integration, created from the Gladys JavaScript template.
- Cloud sign-in (Europe or Americas) and one device per coffee machine, with a "Connected to the cloud" sensor read at a configurable interval.
- `machine_online` and `machine_offline` scene triggers, `refresh_machines` scene action and `machines_status` dashboard widget.
- "Test the connection" configuration button.
- Documentation, manifest texts and messages in English, French, German and Spanish.

### Removed

- The template's demo devices, weather driver, scenes, widget and tests.

[Unreleased]: https://github.com/gboulvin/gladys-de-longhi-coffee-link/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-de-longhi-coffee-link/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-de-longhi-coffee-link/releases/tag/v1.1.0
