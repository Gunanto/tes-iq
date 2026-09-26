[English](README.md) · [繁體中文](README-zh-TW.md) · [简体中文](README-zh.md) · Deutsch

# RPM IQ Exam

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/issues)
[![GitHub stars](https://img.shields.io/github/stars/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/stargazers)
[![Demo](https://img.shields.io/badge/Demo-Live-brightgreen)](https://rpmtest.pages.dev/)

Eine IQ-Test-SPA mit Aufgaben im Stil der Raven's Progressive Matrices (RPM)

## [Live-Demo](https://rpmtest.pages.dev/)

Probiere RPM IQ Exam jetzt aus unter https://rpmtest.pages.dev/

## Screenshot

![Screenshot von RPM IQ Exam](screenshot.png)

*Beispiel einer Aufgabe der Stufe 4: das Muster erkennen und das fehlende Teil auswählen*

## Überblick

RPM IQ Exam ist eine moderne Single Page Application (SPA) auf Grundlage der Raven's Progressive Matrices. Sie bietet wissenschaftlich validierte Tests zur Mustererkennung, um kognitive Fähigkeiten und logisches Denken zu messen.

### Hauptfunktionen

- Authentische RPM-Aufgaben: wissenschaftlich validierte, musterbasierte Fragen
- Adaptives Testen: Schwierigkeit passt sich den Fähigkeiten an
- Detaillierte Auswertung: umfassende Ergebnisse und Leistungsanalyse
- Responsives Design: optimale Darstellung auf allen Geräten
- Barrierefreiheit: inklusives Design nach WCAG 2.1
- Mehrsprachigkeit: Englisch und Japanisch
- Moderne Oberfläche: intuitiv und ansprechend

## Schnellstart

### Voraussetzungen

- Node.js 18.0 oder neuer
- npm oder yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/iq-misc/rpm-iq-exam.git

# Navigate to project directory
cd rpm-iq-exam

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build

```bash
# Production build
npm run build

# Preview build
npm run preview
```

## Bedienung

1. Test starten: den Test auf der Startseite beginnen
2. Fragen beantworten: aus den gezeigten Mustern die beste Antwort wählen
3. Weiter: nach jeder Antwort geht es automatisch zur nächsten Frage
4. Ergebnisse ansehen: nach dem Test die ausführliche Auswertung prüfen

### Über RPM-Aufgaben

Raven's Progressive Matrices:
- messen die Fähigkeit zur Mustererkennung
- sind ein sprachunabhängiger Intelligenztest
- gelten wissenschaftlich als Indikator für fluide Intelligenz
- werden in Bildung, Psychologie und Personalwesen breit eingesetzt

## Tech-Stack

- Frontend: React 18
- TypeScript: typsichere Entwicklung
- Build-Tool: Vite
- Styling: CSS Modules / Styled Components
- State-Management: React Context / Zustand
- Tests: Jest, React Testing Library
- Linting: ESLint, Prettier

## Projektstruktur

```
src/
├── components/        # Reusable components
├── pages/            # Page components
├── hooks/            # Custom hooks
├── utils/            # Utility functions
├── types/            # TypeScript type definitions
├── styles/           # Global styles
├── assets/           # Static assets
└── tests/            # Test files
```

## Tests

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage
```

## Mitwirken

Beiträge zum Projekt sind willkommen. Details stehen im [Leitfaden für Beiträge](CONTRIBUTING.md).

### Arbeitsablauf

1. Dieses Repository forken
2. Einen Feature-Branch anlegen (`git checkout -b feature/amazing-feature`)
3. Änderungen committen (`git commit -m 'Add amazing feature'`)
4. Den Branch pushen (`git push origin feature/amazing-feature`)
5. Einen Pull Request erstellen

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).

## Sicherheit

Wenn du ein Sicherheitsproblem entdeckst, melde es bitte gemäß unserer [Sicherheitsrichtlinie](.github/SECURITY.md).

## Support

- Fehlerberichte: [Issue-Tracker](https://github.com/iq-misc/rpm-iq-exam/issues)
- Fragen und Diskussionen: [Discussions](https://github.com/iq-misc/rpm-iq-exam/discussions)
- Dokumentation: [Wiki](https://github.com/iq-misc/rpm-iq-exam/wiki)

## Roadmap

- [ ] Weitere Aufgabentypen
- [ ] Detaillierte Statistiken und Fortschrittsverfolgung
- [ ] Individuelle Testkonfiguration
- [ ] Funktionen für Teams und Organisationen
- [ ] API-Anbindung
- [ ] Datenexport

## Danksagungen

- Die Forschenden hinter den Raven's Progressive Matrices
- Die Open-Source-Community
- Alle, die beigetragen haben

## Statistiken

![GitHub repo size](https://img.shields.io/github/repo-size/iq-misc/rpm-iq-exam)
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/iq-misc/rpm-iq-exam)
![GitHub last commit](https://img.shields.io/github/last-commit/iq-misc/rpm-iq-exam)

---

Erlebe mit RPM IQ Exam eine bessere kognitive Einschätzung!

<!-- BEGIN gh-mutual-linking -->

### Related projects

- [puzzle-games](https://github.com/oss-awesome/puzzle-games): Awesome list of 2,200+ small OSS puzzle games/tooling on GitHub
- [life](https://github.com/tui-apps/life): Animated Conway's Game of Life in your terminal (Go, Bubble Tea)
- [algebra-visual](https://github.com/tui-apps/algebra-visual): Live terminal function grapher: plot y = f(x) as you type (Go, Bubble Tea, ntcharts)
- [gmv](https://github.com/iq-misc/gmv): Greater Male Variability in IQ: Upper Tail Ratio Analysis up to IQ 175
- [qiskit-getting-started](https://github.com/didvc/qiskit-getting-started): Learn quantum computing with Qiskit! Comprehensive tutorials, examples, and algorithms for beginners. Features Bell states, quantum…
- [prolog-logic-puzzle-solver](https://github.com/didvc/prolog-logic-puzzle-solver): Interactive logic puzzle solver using Prolog and WebAssembly with step-by-step reasoning visualization
- [Kuso-Physics](https://github.com/KusoGames/Kuso-Physics): Open-source chaos physics game. Built with Next.js. Easily self-host on GitHub Pages.
<!-- END gh-mutual-linking -->