[English](README.md) · 繁體中文 · [简体中文](README-zh.md) · [Deutsch](README-de.md)

# RPM IQ Exam

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/issues)
[![GitHub stars](https://img.shields.io/github/stars/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/stargazers)
[![Demo](https://img.shields.io/badge/Demo-Live-brightgreen)](https://rpmtest.pages.dev/)

一個相容瑞文氏推理測驗（Raven's Progressive Matrices，RPM）題型的 IQ 測驗單頁應用程式

## [線上展示](https://rpmtest.pages.dev/)

現在就到 https://rpmtest.pages.dev/ 試試 RPM IQ Exam

## 螢幕截圖

![RPM IQ Exam 螢幕截圖](screenshot.png)

*第 4 級題目範例：找出規律，選出缺少的那一塊*

## 概覽

RPM IQ Exam 是一個以瑞文氏推理測驗為基礎的現代單頁應用程式（SPA）。它提供經過科學驗證的圖形規律辨識測驗，用來衡量認知能力與推理能力。

### 主要功能

- 道地的 RPM 題目：經過科學驗證的圖形規律題
- 適性測驗：依使用者能力調整難度
- 詳細分析：完整的結果與表現分析
- 響應式設計：在所有裝置上都有良好體驗
- 無障礙：符合 WCAG 2.1 的包容性設計
- 多語言支援：支援英文與日文
- 現代介面：直覺又美觀的使用者介面

## 快速開始

### 先決條件

- Node.js 18.0 以上
- npm 或 yarn

### 安裝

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

### 建置

```bash
# Production build
npm run build

# Preview build
npm run preview
```

## 使用方式

1. 開始測驗：從主頁開始測驗
2. 回答問題：從呈現的圖形中選出最合適的答案
3. 前進：每次作答後自動進入下一題
4. 查看結果：測驗結束後查看詳細的分析結果

### 關於 RPM 題目

瑞文氏推理測驗：
- 衡量圖形規律辨識能力
- 是不受語言影響的智力測驗
- 是科學上公認的流體智力指標
- 廣泛用於教育、心理學與人力資源領域

## 技術堆疊

- 前端：React 18
- TypeScript：型別安全的開發
- 建置工具：Vite
- 樣式：CSS Modules / Styled Components
- 狀態管理：React Context / Zustand
- 測試：Jest、React Testing Library
- 程式碼檢查：ESLint、Prettier

## 專案結構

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

## 測試

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage
```

## 貢獻

歡迎為專案做出貢獻！詳情請參閱[貢獻指南](CONTRIBUTING.md)。

### 開發流程

1. Fork 這個儲存庫
2. 建立功能分支（`git checkout -b feature/amazing-feature`）
3. 提交變更（`git commit -m 'Add amazing feature'`）
4. 推送分支（`git push origin feature/amazing-feature`）
5. 建立 Pull Request

## 授權

本專案以 [MIT 授權](LICENSE) 釋出。

## 安全性

如果你發現安全性問題，請依照我們的[安全政策](.github/SECURITY.md)回報。

## 支援

- 錯誤回報：[Issue 追蹤](https://github.com/iq-misc/rpm-iq-exam/issues)
- 問題與討論：[Discussions](https://github.com/iq-misc/rpm-iq-exam/discussions)
- 文件：[Wiki](https://github.com/iq-misc/rpm-iq-exam/wiki)

## 未來規劃

- [ ] 更多題目類型
- [ ] 詳細統計與進度追蹤
- [ ] 自訂測驗設定
- [ ] 團隊與組織功能
- [ ] API 整合能力
- [ ] 資料匯出功能

## 致謝

- 瑞文氏推理測驗的研究者們
- 開源社群
- 所有貢獻者

## 統計

![GitHub repo size](https://img.shields.io/github/repo-size/iq-misc/rpm-iq-exam)
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/iq-misc/rpm-iq-exam)
![GitHub last commit](https://img.shields.io/github/last-commit/iq-misc/rpm-iq-exam)

---

用 RPM IQ Exam 體驗更好的認知評估！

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