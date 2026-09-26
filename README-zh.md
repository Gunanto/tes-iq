[English](README.md) · [繁體中文](README-zh-TW.md) · 简体中文 · [Deutsch](README-de.md)

# RPM IQ Exam

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/issues)
[![GitHub stars](https://img.shields.io/github/stars/iq-misc/rpm-iq-exam)](https://github.com/iq-misc/rpm-iq-exam/stargazers)
[![Demo](https://img.shields.io/badge/Demo-Live-brightgreen)](https://rpmtest.pages.dev/)

一个兼容瑞文推理测验（Raven's Progressive Matrices，RPM）题型的 IQ 测试单页应用

## [在线演示](https://rpmtest.pages.dev/)

现在就在 https://rpmtest.pages.dev/ 体验 RPM IQ Exam

## 截图

![RPM IQ Exam 截图](screenshot.png)

*第 4 级题目示例：找出规律，选出缺失的一块*

## 概览

RPM IQ Exam 是一个基于瑞文推理测验的现代单页应用（SPA）。它提供经过科学验证的图形规律识别测试，用于测量认知能力和推理能力。

### 主要功能

- 正宗的 RPM 题目：经过科学验证的图形规律题
- 自适应测试：根据用户能力调整难度
- 详细分析：全面的结果和表现分析
- 响应式设计：在所有设备上都有良好体验
- 无障碍：符合 WCAG 2.1 的包容性设计
- 多语言支持：支持英文和日文
- 现代界面：直观美观的用户界面

## 快速开始

### 前提条件

- Node.js 18.0 或更高版本
- npm 或 yarn

### 安装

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

### 构建

```bash
# Production build
npm run build

# Preview build
npm run preview
```

## 使用方法

1. 开始测试：从主页开始测试
2. 回答问题：从给出的图形中选出最合适的答案
3. 前进：每次作答后自动进入下一题
4. 查看结果：测试结束后查看详细的分析结果

### 关于 RPM 题目

瑞文推理测验：
- 测量图形规律识别能力
- 是不依赖语言的智力测验
- 是科学界公认的流体智力指标
- 广泛用于教育、心理学和人力资源领域

## 技术栈

- 前端：React 18
- TypeScript：类型安全的开发
- 构建工具：Vite
- 样式：CSS Modules / Styled Components
- 状态管理：React Context / Zustand
- 测试：Jest、React Testing Library
- 代码检查：ESLint、Prettier

## 项目结构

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

## 测试

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:coverage
```

## 贡献

欢迎为项目做出贡献！详情请参阅[贡献指南](CONTRIBUTING.md)。

### 开发流程

1. Fork 本仓库
2. 创建功能分支（`git checkout -b feature/amazing-feature`）
3. 提交改动（`git commit -m 'Add amazing feature'`）
4. 推送分支（`git push origin feature/amazing-feature`）
5. 创建 Pull Request

## 许可证

本项目以 [MIT 许可证](LICENSE) 发布。

## 安全

如果你发现了安全问题，请按照我们的[安全策略](.github/SECURITY.md)报告。

## 支持

- 错误报告：[Issue 跟踪](https://github.com/iq-misc/rpm-iq-exam/issues)
- 问题与讨论：[Discussions](https://github.com/iq-misc/rpm-iq-exam/discussions)
- 文档：[Wiki](https://github.com/iq-misc/rpm-iq-exam/wiki)

## 路线图

- [ ] 更多题目类型
- [ ] 详细统计与进度跟踪
- [ ] 自定义测试配置
- [ ] 团队与组织功能
- [ ] API 集成能力
- [ ] 数据导出功能

## 致谢

- 瑞文推理测验的研究者们
- 开源社区
- 所有贡献者

## 统计

![GitHub repo size](https://img.shields.io/github/repo-size/iq-misc/rpm-iq-exam)
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/iq-misc/rpm-iq-exam)
![GitHub last commit](https://img.shields.io/github/last-commit/iq-misc/rpm-iq-exam)

---

用 RPM IQ Exam 体验更好的认知评估！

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