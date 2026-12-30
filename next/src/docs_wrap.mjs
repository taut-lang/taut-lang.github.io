import { cp, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import {
  contents,
  escapeText,
  external,
  github,
  icon,
  manuals,
  renderDocument,
  t,
} from './pages.mjs'
import { projects } from './projects.mjs'

// Bilingual heading & UI dictionary bridged from upstream Taut & Kova reference sites.
const TEXT_ZH = {
  // Taut Guide
  'Getting Started': '快速上手',
  '1. Install Taut': '1. 安装 Taut',
  '2. GitHub Action': '2. GitHub Action 集成',
  '2. Automate CI with setup-taut': '2. 使用 setup-taut 接入自动化 CI',
  '3. First Verified Program': '3. 第一个可验证程序',
  '3. Your First Verified Program': '3. 你的第一个可验证程序',
  '4. Progressive Verification': '4. 渐进式形式化验证',
  '4. Progressive Verification: 4 Levels': '4. 渐进式形式化验证：4 个层级',
  '5. Model Checking & Ghost': '5. 模型检查与 Ghost',
  '5. Executable Model Checking & Erased ghost Fields': '5. 可执行模型检验与零开销擦除 ghost 字段',
  '6. Diagnostics & Repro Tests': '6. 诊断与反例测试',
  '6. Diagnostics & Counterexample-to-Test': '6. 诊断信息与反例自动生成测试',
  '7. Editor & LSP Setup': '7. 编辑器与 LSP 配置',
  '7. Editor, LSP & Shared Global Cache': '7. 编辑器、LSP 与全局共享缓存',
  '8. Next Steps': '8. 下一步进阶',
  // Taut Syntax
  'Source notation': '源码记法',
  'Source notation & lexical grammar': '源码记法与词法文法',
  'Auto-extracted keywords & operators': '自动提取的关键字与运算符',
  'Names and separators': '标识符与分隔符',
  'Numbers, bytes, booleans and units': '数值、字节、布尔与单位字面量',
  'Text and interpolation': '文本与 f-string 插值',
  'Declarations and types': '声明与类型',
  'Modules and visibility': '模块与可见性',
  'Constants and type names': '常量与类型名',
  'Type constructors': '类型构造器',
  'Records, fields and methods': '记录、字段与方法',
  'Enums and payloads': '枚举与负载',
  'Generic parameters and arguments': '泛型参数与实参',
  'Functions, parameters and effects': '函数、参数与效应',
  'Interfaces, supertraits, Self and dynamic dispatch': '接口、超接口、Self 与动态派发',
  'Expressions and control flow': '表达式与控制流',
  'Bindings, assignment and nested mutation': '绑定、赋值与嵌套变更',
  'Contracts and verification': '契约与验证',
  'Metaprogramming today': '编译期元编程',
  'Systems and GPU programming': '系统与 GPU 编程',
  'Domain-specific declarations': '领域声明语法',
  'Language design review': '语言设计评审',
  // Taut Spec
  '1. Lexical & Modules': '1. 词法与模块',
  '1. Lexical Structure & Modules': '1. 词法结构与模块系统',
  '2. Type System': '2. 类型系统',
  '3. Refinements & Contracts': '3. 精化类型与契约',
  '3. Refinement Types & Function Contracts': '3. 精化类型与函数契约',
  '4. Value Semantics & Perceus': '4. 值语义与 Perceus',
  '4. Value Semantics, Perceus RC & In-Place Reuse': '4. 值语义、Perceus 引用计数与原地复用',
  '5. Control Flow & Match': '5. 控制流与模式匹配',
  '5. Control Flow & Exhaustive Pattern Matching': '5. 控制流与完备模式匹配',
  '6. Functions & Purity': '6. 函数与纯度',
  '6. Functions, Purity, io[Cap] Effects & Async': '6. 函数、纯度、io[Cap] 能力效应与异步',
  '7. Interfaces & Metaprogramming': '7. 接口与元编程',
  '7. Interfaces, Generics, Comptime & Hygienic quote': '7. 接口、泛型、编译期计算与卫生宏',
  '8. StateMachine & @verify.model_check': '8. 状态机与并发模型检查',
  '8. Executable StateMachine & @verify.model_check': '8. 可执行状态机与 @verify.model_check',
  '9. Ghost Fields & Erasure': '9. Ghost 字段与零字节擦除',
  '9. Proof-Only ghost Fields, Non-Interference & Erasure': '9. 仅证明用 ghost 字段、无干扰性与零字节擦除',
  '10. Protocols & Lock Lattice': '10. 协议与无死锁锁格',
  '10. Deadlock-Free @lock.lattice (std.lock), TLA+ & Quint Export': '10. 无死锁锁格 @lock.lattice 与 TLA+/Quint 导出',
  '11. Schema Evolution Lenses': '11. Schema 演化镜头',
  '11. Schema Evolution Lenses (@evolve.*)': '11. Schema 演化镜头（@evolve.*）',
  '12. GPU Kernels & Systems': '12. GPU 内核与系统编程',
  '12. Single-Source @gpu.kernel, Tile-IR GPU & Polyglot FFI': '12. 单源 @gpu.kernel、Tile-IR GPU 与多语言 FFI',
  // Taut Stdlib
  'Core Primitives & Interfaces': '核心原语与接口',
  'Value-Semantic Collections & Cyclic Graph': '值语义容器与循环图',
  'Text, Builder & Unicode': '文本、构建器与 Unicode',
  'Math, Numerics, FFT & Linear Algebra': '数学、数值、FFT 与线性代数',
  'Serialization & Compression': '序列化与压缩',
  'Regular Expressions': '正则表达式（防 ReDoS）',
  'Time, Clocks & Durations': '时间、时钟与时长',
  'Deterministic PRNG': '确定性伪随机数',
  'Assertions & Test Harness': '断言与测试框架',
  'Formal Verification Attributes': '形式化验证属性',
  'Deadlock-Free Lock Lattice': '无死锁锁格',
  'Verified Schema Evolution': '可验证 Schema 演化',
  'Memory & Reuse Contracts': '内存与原地复用契约',
  'C-ABI Layout & Linkage': 'C-ABI 布局与链接',
  '100% Pure-Taut LLM & MoE Inference': '100% 纯 Taut LLM 与 MoE 推理',
  'Neural Nets, Autograd & GPU Training': '神经网络、自动微分与 GPU 训练',
  'Single-Source GPU & Tensor Runtime': '单源 GPU 与张量运行时',
  // Taut Cookbook
  'From Python / Go / Rust / TS': '60 秒语言对照',
  'From Python / Go / Rust / TypeScript to Taut (60-Second Rosetta)': '从 Python / Go / Rust / TypeScript 迁移到 Taut（60 秒对照表）',
  '1. Text, F-Strings & Regex': '1. 文本、f-string 与正则',
  '1. Text, F-Strings, Slicing & ReDoS-Proof Regex': '1. 文本、f-string、切片与防 ReDoS 正则',
  '2. Collections, Map & Sorting': '2. 容器、Map 与排序',
  '2. Collections: List, Map, Deque & Sorting': '2. 容器集合：List、Map、Deque 与排序',
  '3. JSON, CSV & Serde': '3. JSON、CSV 与编解码',
  '3. Structured Data: Zero-AST JSON Serde & CSV': '3. 结构化数据：零 AST JSON 编解码与 CSV',
  '4. Errors (?) & RAII Drop': '4. 错误处理与 RAII Drop',
  '4. Idiomatic Error Handling (?, ??) & RAII Cleanup (Drop)': '4. 地道错误处理（? / ??）与 RAII 自动清理（Drop）',
  '5. Files, Env & Crypto/JWT': '5. 文件、环境与密码/JWT',
  '5. Files, Environment Variables, SHA-256 & HS256 JWT': '5. 文件、环境变量、SHA-256 与 HS256 JWT',
  '6. Threads, Channels & Atomics': '6. 线程、通道与原子操作',
  '6. Concurrency: OS Threads, MPMC Channels & Atomic Counters': '6. 并发：OS 线程、MPMC 通道与原子计数器',
  '7. HTTP Server & @test': '7. HTTP 服务与 @test',
  '7. HTTP/1.1 Server, C10K Sharded Reactors & Zero-Leak @test': '7. HTTP/1.1 服务、C10K 分片反应堆与零泄漏 @test',
  '8. Refinements & Calendar Date': '8. 精化类型与日历 Date',
  '8. Dependent Record Invariants (Calendar Date)': '8. 依赖记录不变量（日历日期）',
  '9. Ledger Conservation & Linear Tx': '9. 账本守恒与线性事务',
  '9. Business Correctness: Conservation Laws, Scoped assert { ...; P } & Linear Tx/FailedTx': '9. 业务正确性：守恒律、作用域证明与线性事务状态机',
  '10. StateMachine, ghost & DST': '10. 状态机、ghost 与仿真',
  '10. Code-as-Verification: StateMachine + ghost + Assume-Guarantee DST': '10. 代码即验证：StateMachine + ghost + 确定性仿真',
  '11. E0703 Non-Interference': '11. E0703 零耦合证明',
  '11. Guaranteeing Zero Runtime Coupling with E0703': '11. 用 E0703 静态保证证明代码零运行时耦合',
  '12. WF vs SF Liveness': '12. WF 与 SF 活性检查',
  '12. Debugging Crash-Loop Liveness: weak_fair vs strong_fair': '12. 排查崩溃循环活性：weak_fair 与 strong_fair',
  '13. Schema Evolution Lenses': '13. Schema 演化镜头',
  '13. Lossless Schema Evolution Lenses': '13. 无损 Schema 演化镜头（@evolve.migration）',
  '14. Lock Lattice & Polyglot FFI': '14. 锁格与多语言 FFI',
  '15. Embedded (ESP32) & Wasm64': '15. 嵌入式与 Wasm64',
  '16. GameDev ECS & GPUI Desktop': '16. 游戏 ECS 与桌面 UI',
  '17. Single-Source @gpu.kernel': '17. 单源 @gpu.kernel',
  '18. PyTorch-Style std/nn': '18. PyTorch 风格 std/nn',
  '19. Llama-3 Inference & Training': '19. Llama-3 推理与训练',
  '20. Python Interop & NumPy': '20. Python 互操作与 NumPy',
  '21. No-GIL Wheels & 0-Annot. Safety': '21. 无 GIL 扩展与零注解安全',
  '22. ADT Induction & Lean 4 Export': '22. 归纳证明与 Lean 4 导出',
  '23. pack_bits & Comptime Match': '23. pack_bits 与编译期匹配',
  // Taut References
  '1. CLI Reference': '1. CLI 命令行参考',
  '1. CLI Subcommands': '1. CLI 子命令',
  '2. Error Code Catalog': '2. 错误码目录',
  '2. Diagnostic & Error Code Catalog': '2. 诊断与错误码目录',
  '3. Compiler Attributes': '3. 编译器属性',
  '3. Compiler Attributes Reference': '3. 编译器属性参考',
  '4. Architecture & ADRs': '4. 架构与 ADR',
  '4. Architecture Docs & ADRs': '4. 架构设计文档与 ADR',
  '5. Ecosystem & Apps': '5. 生态与应用',
  '5. Ecosystem Workspaces & Industrial Validation Apps': '5. 生态工作区与工业级验证应用',
  '6. Cross-Compilation Targets (32)': '6. 32 个交叉编译目标',
  '6. Cross-Compilation Targets (32 Built-In)': '6. 跨平台交叉编译目标（内置 32 目标）',
  '7. Releases & Packaging': '7. 发布与打包',
  '7. Multi-Platform Pre-Releases, Packaging & Org Migration': '7. 多平台预发布包、打包与组织迁移',
  // Taut AI Demo
  'Taut Engine Setup': 'Taut 引擎初始化',
  'Local Inference Chat': '本地推理对话',
  'Under the Hood · Compiled Directly by Taut': '底层原理 · 100% 由 Taut 直接编译',
  // Kova headings & UI
  '1. Install Kova v1.3.4': '1. 安装 Kova v1.3.4',
  '2. First Native Executable (Zero cc/ld)': '2. 第一个原生可执行文件（零 cc/ld）',
  '3. Dynamic Executables & Shared Libraries': '3. 动态可执行文件与共享库',
  '4. 3-Tier Verification & Alive2 Proof': '4. 三档形式化验证与 Alive2 等价证明',
  '5. Embedding libkova (C / Rust / Python)': '5. 嵌入 libkova（C / Rust / Python）',
  '6. PGO (.kpgo), Disk Cache & Autotuning': '6. PGO（.kpgo）、磁盘缓存与自动调参',
  "7. Using Kova as Taut's Backend": '7. 作为 Taut 原生后端使用',
  '1. KIR v0.1 Design & 16B Arena Layout': '1. KIR v0.1 设计与 16B 平坦 Arena 布局',
  '2. Orthogonal 4-D ABI & Register Control': '2. 正交四维 ABI 与寄存器保留控制',
  '3. Core Instructions & Tier-1 Intrinsics': '3. 核心指令与 Tier-1 便携原语',
  '4. Out-of-Tree Target Packs (.ktpk v4)': '4. 树外目标包（.ktpk v4）与 6 大架构',
  '5. Ring-2 Opt-In Modules': '5. Ring-2 按需扩展模块',
  '6. v1.0+ Wire-Format Stability Guarantees': '6. v1.0+ 线缆格式稳定承诺',
  '1. CLI Subcommands': '1. CLI 子命令总览',
  '2. libkova C-ABI Reference': '2. libkova C-ABI 接口参考',
  '3. Architecture Design Documents': '3. 架构设计文档与规范',
  '1. Four Structural Problems in LLVM': '1. LLVM 的四大结构性死锁',
  '2. Case Study: ESP32 / Xtensa Lock-Out': '2. 深度解剖：ESP32 / Xtensa 排异案例',
  "3. Kova's Six First-Principles Tenets": '3. Kova 的六条第一性原理铁律',
  '4. Positioning vs. LLVM / Cranelift / QBE': '4. 与 LLVM / Cranelift / QBE 定位对比',
  '5. Three-Ring Scope & Honest Trade-Offs': '5. 三圈层边界与坦诚工程权衡',
  '6. Measured Proof Points (v1.3.4)': '6. 实测验证结果（v1.3.4）',
  'macOS Universal': 'macOS 通用版 (arm64+x64)',
  'Linux (x64 / ARM64)': 'Linux (x64 / ARM64)',
  'Windows (x64 / ARM64)': 'Windows (x64 / ARM64)',
  'Build from Source': '从源码构建',
  'macOS / Linux Script': 'macOS / Linux 脚本',
  'Windows PowerShell': 'Windows PowerShell',
  'Homebrew / WinGet / Gemfury': 'Homebrew / WinGet / 包管理器',
  'C Host (kova.h)': 'C 语言嵌入 (kova.h)',
  'Rust (kova-sys)': 'Rust (kova-sys)',
  'Python 3 (ctypes)': 'Python 3 (ctypes)',
  'All': '全部',
  'Core SSA': '核心 SSA',
  'Memory & Atomic': '内存与原子',
  'Tier-1 Intrin': 'Tier-1 原语',
  'SIMD & Crypto': 'SIMD 与密码学',
  'Verify / Escape': '验证与逃生舱',
  'Build & Link': '构建与链接',
  'Verify & Fuzz': '验证与模糊测试',
  'Run / JIT / PGO': '运行 / JIT / PGO',
  'Packs & Ring-2': '目标包与 Ring-2',
  'IR & Inspect': 'IR 与检查',
  'Dimension': '维度',
  'KIR Syntax': 'KIR 语法',
  'Behavior & Use Cases': '行为与适用场景',
  'Operation': '操作',
  'Category': '分类',
  'Semantics & Target Lowering': '语义与目标降级',
  'Target Profile': '目标配置',
  'Binary Format': '二进制格式',
  'Overlays & Hardware Features': '扩展叠加与硬件特性',
  'Benchmark': '基准项目',
  'Relative': '相对耗时',
  'Cold Compile (LLVM / Kova)': '冷编译耗时（LLVM / Kova）',
  'Binary Size (LLVM / Kova)': '产物体积（LLVM / Kova）',
  'Verification Gate': '验证门禁',
  'Scope & Command': '覆盖范围与命令',
  'Measured Result': '实测结果',
  'Command': '命令',
  'Description': '说明',
  'Apple Silicon ARM64: Kova -O3 vs. LLVM 22 -O2': 'Apple Silicon ARM64：Kova -O3 vs. LLVM 22 -O2',
  'Self-Hosting Fixed Point: Stage-0 vs. Stage-1 Bit-Identical': '自举不动点：Stage-0 与 Stage-1 比特完全一致',
  'Full-Stack Formal Verification & Hardware Emulation Gates': '全栈形式化验证与硬件仿真门禁',
}

const LEGACY_PRESET_MAP = {
  refinements: 'percent',
  'state-machine': 'gate',
  'date-record': 'percent',
  'inventory-conservation': 'page',
  'ghost-leak': 'ghost_bad',
  'liveness-fairness': 'parcel_ok',
  'protocol-desugar': 'gate',
  'zero-gc-systems': 'value',
  'zero-annot-safety': 'page',
  'layer3-peano-proof': 'factorial',
  'pack-bits-comptime': 'value',
}

export const TAUT_SUBPAGES = {
  docs: {
    title: ['Documentation Hub — Taut', '文档中心 · Taut'],
    desc: [
      'Readable native HTML engineering guides for Taut: formal verification, MVS & Perceus memory model, language tour & style rules, 10-repo ecosystem, compiler & Kova backend, and AI agent workflows.',
      'Taut 可读工程文档中心：形式化验证、MVS 与 Perceus 零 GC 内存模型、语言迁移与风格规范、10 仓库纯 Taut 生态、编译器与 Kova 后端，以及 AI Agent 工程工作流。',
    ],
    layout: 'full',
    githubPath: 'site/docs/index.html',
    zhBanner:
      '<strong>中文导读 · 7 篇核心工程指南（零 GitHub 源码文件跳转）</strong><p>点击下方任意专题卡片，即可直接在线阅读完整工程文档：包含 4 卡片交互式形式化验证演示、Perceus 零 GC 内存模型、Go/Rust/Python 迁移与风格规则、10 仓库生态总览、纯 Taut 自举编译器与 Kova 后端架构，以及 FTDD 与 AI Agent 规范。</p>',
  },
  'docs/formal-verification': {
    title: ['Formal Verification Guide — Taut Docs', '形式化验证指南 · Taut 文档'],
    desc: [
      'Interactive 4-card proof showcase (binary search, zero-heap kernels, @verify.law broken-impl catchers, Minkowski/Softmax/BFT/ModelCheck), progressive 3-layer stack, Lean 4 receipts, and threat model.',
      '交互式 4 卡片形式化验证展示（二分查找严密性、零堆核函数、@verify.law 抓坏实现、闵可夫斯基度规/Softmax/BFT/编译期模型检验）、三层渐进式证明栈、Lean 4 收据与威胁模型。',
    ],
    layout: 'reader',
    srcFile: 'docs/formal-verification.html',
    githubPath: 'site/docs/formal-verification.html',
    extraHead: '\n  <script src="/taut/showcase.js" defer></script>',
    zhBanner:
      '<strong>中文导读 · 交互式 4 卡片形式化验证指南</strong><p>下方卡片支持实时切换「已证实现」与「注入缺陷」，直接查看编译期精确诊断（<code>E0410</code>、<code>E0431</code>、<code>E0703</code>、<code>@verify.law</code> 拒坏实现、<code>exact { ... }</code> 实数精化桥与 4 步模型检查反例轨迹）。</p>',
  },
  'docs/memory-and-runtime': {
    title: ['Memory Model & Zero-GC Runtime — Taut Docs', '内存模型与零 GC 运行时 · Taut 文档'],
    desc: [
      'Mutable Value Semantics (MVS), Perceus reference counting, CoW guards, @mem.no_heap/@mem.no_rc, borrowed @mem.view, @linear typestates, and the Pure-Taut OS PAL.',
      '可变值语义（MVS）、Perceus 引用计数、CoW 守卫、@mem.no_heap/@mem.no_rc、零开销借用视图、@linear 线性类型状态与纯 Taut 操作系统 PAL。',
    ],
    layout: 'reader',
    srcFile: 'docs/memory-and-runtime.html',
    githubPath: 'site/docs/memory-and-runtime.html',
    zhBanner:
      '<strong>中文导读 · 零 GC 内存与运行时架构</strong><p>详解 Taut 如何通过可变值语义（MVS）与 Perceus 独占原地复用实现零 GC 停顿与 C 级性能，涵盖无堆内核、线性资源防双释与 C10K 协程调度。</p>',
  },
  'docs/language-and-style': {
    title: ['Language Tour, Migration & Style — Taut Docs', '语言导览、迁移与风格规范 · Taut 文档'],
    desc: [
      'Go/Rust/Python/OCaml migration guide, nominal types, @ffi.repr enums, canonical OOP vs procedural API rules, S001–S063 style checks, and PR review gate.',
      '从 Go/Rust/Python/OCaml 迁移指南、零成本名义类型、@ffi.repr 枚举、标准库 OOP 与过程式分层、S001–S063 风格门禁与 PR 审查清单。',
    ],
    layout: 'reader',
    srcFile: 'docs/language-and-style.html',
    githubPath: 'site/docs/language-and-style.html',
    zhBanner:
      '<strong>中文导读 · 语言习惯与工程风格规范</strong><p>系统梳理 Taut 的设计决策（D-01 至 D-88）、名义 <code>type</code> 与透明 <code>alias</code> 的边界、OOP 与纯函数分层原则，以及自动化 <code>lint_style</code> 门禁。</p>',
  },
  'docs/compiler-and-kova': {
    title: ['Pure-Taut Compiler & Kova Backend — Taut Docs', '纯 Taut 编译器与 Kova 后端 · Taut 文档'],
    desc: [
      'Zero-Rust Pure-Taut self-hosting compiler pipeline, High-MIR, KBC v2, Kova native backend & 32 targets, and 3-stage Thompson DDC fixed-point verification.',
      '零 Rust 纯 Taut 自举编译器流水线、High-MIR、KBC v2、Kova 原生后端与 32 目标支持，以及三阶段 Thompson DDC 不动点验证。',
    ],
    layout: 'reader',
    srcFile: 'docs/compiler-and-kova.html',
    githubPath: 'site/docs/compiler-and-kova.html',
    zhBanner:
      '<strong>中文导读 · 自举编译器与 Kova 后端</strong><p>深入解析全纯 Taut 编译器分层（syntax / comptime / verify / mir / driver）、Kova 无 LLVM 原生后端、跨目标指令编码与 64 位 QF_BV 翻译验证。</p>',
  },
  'docs/ecosystem': {
    title: ['10-Repo Pure-Taut Ecosystem — Taut Docs', '10 仓库纯 Taut 生态全景 · Taut 文档'],
    desc: [
      'Architecture map, verified coverage scoreboards, and live arena benchmarks across all 10 Pure-Taut repos: taut, kova, gantry, carve, pivot, wasmvm, keel, p9ir, taut-lean, and taut-kit.',
      '全部 10 个纯 Taut 仓库（taut、kova、gantry、carve、pivot、wasmvm、keel、p9ir、taut-lean、taut-kit）的架构版图、形式化覆盖率与实测基准总览。',
    ],
    layout: 'reader',
    srcFile: 'docs/ecosystem.html',
    githubPath: 'site/docs/ecosystem.html',
    zhBanner:
      '<strong>中文导读 · 10 仓库纯 Taut 生态版图</strong><p>一站浏览全生态 10 个零 Rust 纯 Taut 仓库的职责边界、形式化定理与覆盖率进度，以及各领域与 C/Go/Python/Wasm/Lean 官方实现的实测对比。</p>',
  },
  'docs/ai-agents-and-skills': {
    title: ['AI Agents, FTDD & Skills — Taut Docs', 'AI Agent 工程与 FTDD 规范 · Taut 文档'],
    desc: [
      'Formal-and-Test-Driven Development (FTDD 4R loop), anti-reward-hacking verification receipts, context-compression workflows, and agent engineering guardrails.',
      '形式化+测试驱动开发（FTDD 4R 闭环）、反奖赏劫持验证收据、上下文压缩工作流与 AI 编码 Agent 工程护栏。',
    ],
    layout: 'reader',
    srcFile: 'docs/ai-agents-and-skills.html',
    githubPath: 'site/docs/ai-agents-and-skills.html',
    zhBanner:
      '<strong>中文导读 · FTDD 4R 与 AI 工程护栏</strong><p>介绍如何在 Taut 生态中落地「红形式化 → 绿形式化 → 可执行回归 → 棘轮锁死」四步 FTDD 闭环，以及防止 AI 弱化契约的防作弊验证门禁。</p>',
  },
  'taut-lean': {
    title: ['taut-lean — Pure-Taut Lean 4 Prover & Kernel — Taut', 'taut-lean · 纯 Taut Lean 4 证明器与内核'],
    desc: [
      '100% Pure-Taut Lean 4 theorem prover and 0-axiom De Bruijn kernel with strict parity against official Lean 4.36.0 and standalone native binary distribution.',
      '100% 纯 Taut 编写的 Lean 4 定理证明器与零公理 De Bruijn 内核，与官方 Lean 4.36.0 严格等价并以数 MB 单二进制独立分发。',
    ],
    layout: 'reader',
    githubPath: 'site/taut-lean/index.html',
    zhBanner:
      '<strong>中文导读 · 纯 Taut 实现的 Lean 4 内核与证明器</strong><p><code>taut-lean</code> 以 100% 纯 Taut 实现 Lean 4.36.0 类型检查内核与前端，全仓库 100.00% <code>LOCKED_100</code> 验证覆盖，可离线复核 Taut 导出的 Lean 4 证明包。</p>',
  },
  guide: {
    title: ['Getting Started Guide — Taut', '入门指南 · Taut'],
    desc: [
      'Install Taut on macOS, Linux, or Windows, set up CI, and walk through progressive formal verification from everyday code to model-checked StateMachines.',
      '在 macOS、Linux 或 Windows 安装 Taut，接入自动化 CI，从零注解日常代码平滑进阶到可执行 StateMachine 模型检验与原生构建。',
    ],
    layout: 'reader',
    githubPath: 'site/guide/index.html',
    zhBanner:
      '<strong>中文导读 · 8 步快速上手 Taut</strong><p>本指南按步骤带你完成多平台预编译包安装、<code>setup-taut</code> CI 接入、第一个精化契约验证、4 级渐进式形式化验证、可执行 <code>StateMachine</code> 模型检查与 <code>ghost</code> 擦除、反例测试生成及 VS Code / LSP 配置。右侧命令均可一键复制，也可前往 <a href="/taut/verification/">形式化验证专题</a> 或 <a href="/taut/playground/">在线演练场</a> 立即体验。</p>',
  },
  syntax: {
    title: ['Syntax Quick-Reference — Taut', '语法速查手册 · Taut'],
    desc: [
      'Source-linked inventory of Taut keywords, operators, declarations, nominal types, refinements, ghost proofs, and GPU attributes.',
      '与编译器源码同步提取的 Taut 关键字、运算符、名义类型、精化契约、ghost 证明与 GPU 语法速查手册。',
    ],
    layout: 'reader',
    githubPath: 'site/syntax/index.html',
    heroZh: {
      h1: 'Taut 语法速查手册',
      lead: '直接从编译器词法与语法定义自动同步的 Taut 文法速查表。需要完整规范请看 <a href="/taut/spec/">语言规范</a>，或在 <a href="/taut/playground/">在线演练场</a> 实时运行语法示例。',
    },
    zhBanner:
      '<strong>中文导读 · 自动同步语法参考</strong><p>本页由 <code>taut/scripts/sync_site.py</code> 直接从编译器 <code>crates/taut-syntax/src/lexer.rs</code> 与语法解析器同步生成，覆盖 35 个核心关键字、21 个上下文契约/宏关键字、名义 <code>type</code> / 透明 <code>alias</code>、精化 <code>where</code> 契约、可执行 <code>StateMachine</code>、<code>ghost</code> 零字节擦除块与单源 <code>@gpu.kernel</code>。左侧目录支持中英文快速跳转。</p>',
  },
  spec: {
    title: ['Language Specification — Taut', '语言规范 · Taut'],
    desc: [
      'Complete normative Taut language specification: lexical modules, nominal & refinement types, Perceus RC, io[Cap] effects, StateMachine model checking, ghost erasure, and GPU kernels.',
      'Taut 完整语言规范：目录即包模块系统、名义与精化类型、Perceus 引用计数、io[Cap] 效应、StateMachine 模型检查、ghost 零字节擦除与单源 GPU 内核。',
    ],
    layout: 'reader',
    githubPath: 'site/spec/index.html',
    heroZh: {
      eyebrow: '语言规范 · Taut 0.6.1',
      h1: 'Taut 完整语言规范',
      lead: '定义 Taut 词法与目录即包规则、名义类型与精化契约、Perceus 零 GC 内存复用、<code>io[Cap]</code> 能力效应、可执行状态机模型检查、<code>ghost</code> 非干扰与零字节擦除，以及单源 GPU 与 FFI 语义。',
    },
    zhBanner:
      '<strong>中文导读 · 12 章规范总览</strong><p>本规范按 12 个章节组织：第 1–4 章定义词法、类型、精化契约与 Perceus 原地复用；第 5–7 章覆盖模式匹配、纯度/效应与卫生宏；第 8–11 章详解 <code>StateMachine</code>、<code>ghost</code>（<code>E0703</code>）、<code>@lock.lattice</code> 死锁预防与 Schema 演化镜头；第 12 章涵盖 <code>@gpu.kernel</code> 与多语言 FFI。具体条款保留规范英文原文以确保与编译器实现逐字对齐。</p>',
  },
  stdlib: {
    title: ['Standard Library — Taut', '标准库参考 · Taut'],
    desc: [
      'Zero-GC Pure-Taut Standard Library (24 namespaces, 97 modules) auto-indexed from std/ with Perceus live_objects=0 verification.',
      '100% 纯 Taut 编写的零 GC 标准库目录（24 个命名空间、97 个模块），直接由 std/ 自动索引并支持实时检索过滤。',
    ],
    layout: 'full',
    githubPath: 'std/',
    heroZh: {
      eyebrow: '纯 Taut 标准库参考 · 自动同步',
      h1: '100% 纯 Taut 标准库',
      lead: '全部模块以纯 Taut 编写并经 Perceus <code>live_objects = 0</code> 验证（由 <code>scripts/sync_site.py</code> 直接从 <code>std/</code> 同步生成）。使用 <code>import std.&lt;namespace&gt;.&lt;module&gt;</code> 默认限定导入，点击下方任意模块标签即可直达 GitHub 源码。',
    },
    zhBanner:
      '<strong>中文导读 · 零 GC 标准库检索</strong><p>下方 24 个命名空间、97 个模块均由 CI 从 <code>std/</code> 自动同步：支持按关键字搜索或按分类标签筛选（核心数据结构、数学与线性代数、网络与 HTTP、并发原语、形式化验证属性、AI/GPU 扩展等），所有有状态容器与句柄均采用统一 OOP 风格（<code>Type.new(...)</code> 与实例方法）。</p>',
  },
  cookbook: {
    title: ['Cookbook — Taut', '实战食谱 · Taut'],
    desc: [
      'Everyday Taut idioms first (text, collections, JSON, errors, threads, HTTP), then progressive formal contracts, StateMachines, GPU kernels, and Python interop.',
      '先写地道日常代码（文本、容器、JSON、错误处理、线程与 HTTP），再按需解锁精化契约、状态机模型检查、单源 GPU 与 Python 互操作。',
    ],
    layout: 'reader',
    githubPath: 'site/cookbook/index.html',
    zhBanner:
      '<strong>中文导读 · 23 篇实战食谱</strong><p>先以 60 秒 Rosetta 对照表快速从 Python / Go / Rust / TypeScript 迁移，随后分为<strong>第一部分（1–7：日常文本、容器、JSON、错误处理、加密、并发与 HTTP）</strong>与<strong>第二部分（8–23：精化类型、账本守恒、StateMachine、E0703 无干扰性、锁格、单源 GPU 内核、神经网络与 Lean 4 导出）</strong>。使用左侧目录快速跳转。</p>',
  },
  references: {
    title: ['CLI, Diagnostics & Attributes Reference — Taut', '命令行、错误码与属性参考 · Taut'],
    desc: [
      'Complete reference for Taut CLI subcommands, diagnostic error codes, compiler attributes, ADRs, ecosystem apps, and 32 cross-compilation targets.',
      'Taut 完整工程参考：CLI 子命令、诊断与错误码目录、编译器属性清单、架构 ADR、生态项目与 32 个内置交叉编译目标。',
    ],
    layout: 'reader',
    githubPath: 'site/references/index.html',
    heroZh: {
      eyebrow: '工程参考手册 · Taut',
      h1: '命令行、错误码、属性与架构文档',
      lead: '涵盖 <code>taut</code> 全部 CLI 子命令、L0/L1/L2/L3 诊断错误码（<code>E0410</code>、<code>E0703</code>、<code>E0763</code>、<code>E0821</code>、<code>E0950</code> 等）、编译器属性、ADR 架构文档与 32 个跨平台交叉编译目标。',
    },
    zhBanner:
      '<strong>中文导读 · 编译器参考速查</strong><p>本页汇总 Taut 工具链与编译器内部参考表：包含 CLI 命令与标志、错误码分类（类型/精化/线性资源/门禁/并发）、属性命名空间、核心 ADR 索引及多平台打包与交叉编译目标矩阵。使用左侧目录快速定位章节。</p>',
  },
  'ai-demo': {
    title: ['Live Browser AI Demo — Taut', '浏览器本地 AI 推理演示 · Taut'],
    desc: [
      '100% Pure-Taut compiled browser LLM engine: 83 KB standalone Wasm32 SIMD + 25 KB zero-extension WebGPU WGSL running Qwen2.5 & SmolLM2 locally with zero ONNX.',
      '100% 由 Taut 直接编译的浏览器端大语言模型推理引擎：83 KB 独立 Wasm32 SIMD + 25 KB 零扩展 WebGPU WGSL，本地运行 Qwen2.5 与 SmolLM2，零 ONNX/Transformers.js 依赖。',
    ],
    layout: 'full',
    githubPath: 'examples/browser_ai/',
    extraHead: '\n  <script type="module" src="./ai-demo.js"></script>',
    heroZh: {
      eyebrow: '100% 纯 Taut 编写并编译 · 零 ONNX / Transformers.js',
      h1: '在浏览器内直接运行由 Taut 编译的 LLM 推理引擎',
      lead: '从 GGUF v3 零拷贝解析、15.1 万词表 GPT-2 BPE 分词、Top-K/Top-P 采样、12 个单源 <code>@gpu.kernel</code> WebGPU WGSL 量化算子，到完整的 Wasm32 SIMD CPU Transformer，全部以纯 Taut 编写、经 <code>taut check</code> 静态验证，并编译为约 <strong>83 KB Wasm32 + 25 KB WGSL</strong>（比 ONNX Runtime Web 小约 300 倍）。',
    },
    zhBanner:
      '<strong>中文说明 · 100% 浏览器本地推理</strong><p>本页直接运行 Taut 编译器产出的 <code>taut_ai_engine.wasm</code> 与 <code>taut_ai_kernels.wgsl</code>：首次点击 <strong>Load Model</strong> 将把开源量化模型（推荐 Qwen2.5-0.5B 中英双语，或 88 MiB 快速加载的 SmolLM2-135M）缓存在浏览器本地 Cache API 中，支持离线对话、拖拽本地 <code>.gguf</code> 文件，并在下方检视真实运行中的 <code>.taut</code> 源码与生成的 WGSL 着色器。</p>',
  },
}

export const KOVA_SUBPAGES = {
  guide: {
    title: ['Getting Started — Kova', '快速入门 · Kova'],
    desc: [
      'Install Kova on macOS Universal, Linux, and Windows; compile KIR to zero-cc/ld native executables, verify UB & Alive2 equivalence, and embed libkova.',
      '在 macOS Universal、Linux 与 Windows 安装 Kova，零 cc/ld 编译 KIR 为原生可执行文件，开启三档验证与 Alive2 等价证明，并嵌入 libkova。',
    ],
    layout: 'reader',
    githubPath: 'site/guide/index.html',
  },
  spec: {
    title: ['KIR & Target Specification — Kova', 'KIR 与目标合约规范 · Kova'],
    desc: [
      'Normative reference for Kova KIR v0.1 16-byte arena layout, block-parameter SSA, orthogonal 4-D ABI, Tier-1 intrinsics, .ktpk v4 target packs, and Ring-2 modules.',
      'Kova KIR v0.1 规范：16 字节平坦 Arena 布局、块参数 SSA、正交四维 ABI、Tier-1 便携原语、.ktpk v4 树外目标包与 Ring-2 扩展模块。',
    ],
    layout: 'reader',
    githubPath: 'site/spec/index.html',
  },
  reference: {
    title: ['CLI & C-ABI Reference — Kova', '命令行与 C-ABI 接口参考 · Kova'],
    desc: [
      'Searchable catalog of all Kova CLI subcommands, stable libkova C-ABI exports (include/kova.h), and Kova architecture design documents.',
      '可检索的 Kova 全部 CLI 子命令、稳定的 libkova C-ABI 导出接口（include/kova.h）与完整架构设计文档索引。',
    ],
    layout: 'reader',
    githubPath: 'site/reference/index.html',
  },
  benchmarks: {
    title: ['Benchmarks & Verification — Kova', '性能基准与形式化验证 · Kova'],
    desc: [
      'Measured Kova -O3 vs LLVM 22 -O2 runtime, cold compile speed, binary size, 3-stage DDC self-hosting, and machine-checked Lean 4 & Alive2 proofs.',
      '实测 Kova -O3 对照 LLVM 22 -O2 的运行性能、冷编译速度、二进制体积、三阶段自举不动点与 Lean 4 / Alive2 验证数据。',
    ],
    layout: 'reader',
    githubPath: 'site/benchmarks/index.html',
  },
  why: {
    title: ['Why Kova? — Kova', '为什么做 Kova · Kova'],
    desc: [
      'Why build a Pure-Taut compiler backend from scratch: four structural deadlocks in legacy backends, ESP32/Xtensa case study, six tenets, and honest trade-offs.',
      '为什么重写而不是修补 LLVM：深度剖析传统后端四大结构性死锁、ESP32/Xtensa 案例、Kova 六条第一性原理与三圈层坦诚权衡。',
    ],
    layout: 'reader',
    githubPath: 'site/why/index.html',
  },
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&middot;/g, '·')
    .replace(/&mdash;/g, '—')
    .replace(/&rarr;/g, '→')
    .replace(/&larr;/g, '←')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function zhFor(enRaw) {
  const clean = stripTags(enRaw)
  if (TEXT_ZH[clean]) return TEXT_ZH[clean]
  if (/^1\.\s+Install Kova v\d+\.\d+\.\d+$/.test(clean))
    return clean.replace(/^1\.\s+Install Kova\s+/, '1. 安装 Kova ')
  if (/^6\.\s+Measured Proof Points \(v\d+\.\d+\.\d+\)$/.test(clean))
    return clean.replace(/^6\.\s+Measured Proof Points\s+\((v\d+\.\d+\.\d+)\)$/, '6. 实测验证结果（$1）')
  return clean
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function rewriteLinks(html, project, slug = '') {
  return html.replace(/\b(href|src)="([^"]+)"/g, (full, attr, raw) => {
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      if (raw === 'https://taut-lang.github.io/' || raw === 'https://taut-lang.github.io') {
        return `${attr}="/"`
      }
      const mOwn = raw.match(/^https:\/\/taut-lang\.github\.io\/(taut|kova)\/(.+)$/)
      if (mOwn) return `${attr}="/${mOwn[1]}/${mOwn[2]}"`
      return full
    }
    if (raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('data:') || raw.startsWith('/')) {
      return full
    }
    // Rewrite legacy playground #preset=... anchors to canonical ?example=... query params.
    if (project === 'taut') {
      const mPreset = raw.match(/^\.\.\/playground\/#preset=([a-z0-9_-]+)$/i)
      if (mPreset) {
        const mapped = LEGACY_PRESET_MAP[mPreset[1]] || 'percent'
        return `${attr}="/taut/playground/?example=${mapped}"`
      }
      // Rewrite docs/*.html links (from sibling /taut/* or inside /taut/docs/*) to unified /taut/docs/<name>/ routes.
      const mDocsSibling = raw.match(/^(?:\.\.\/)?docs\/([a-z0-9-]+)\.html(#.*)?$/i)
      if (mDocsSibling) {
        return `${attr}="/taut/docs/${mDocsSibling[1]}/${mDocsSibling[2] || ''}"`
      }
      if (slug === 'docs' || slug.startsWith('docs/')) {
        if (raw === './' || raw === './index.html') return `${attr}="/taut/docs/"`
        const mDocsLocal = raw.match(/^\.\/([a-z0-9-]+)\.html(#.*)?$/i)
        if (mDocsLocal) {
          return `${attr}="/taut/docs/${mDocsLocal[1]}/${mDocsLocal[2] || ''}"`
        }
      }
    }
    if (raw === '../' || raw === '../index.html') {
      return `${attr}="/${project}/"`
    }
    if (raw.startsWith('../#')) {
      return `${attr}="/${project}/${raw.slice(3)}"`
    }
    if (raw.startsWith('../')) {
      return `${attr}="/${project}/${raw.slice(3)}"`
    }
    return full
  })
}

function injectBilingualTags(html, heroZh) {
  let out = html

  if (heroZh?.eyebrow) {
    out = out.replace(/<p class="eyebrow">([\s\S]*?)<\/p>/, (m, inner) =>
      m.includes('data-zh=') ? m : `<p class="eyebrow" data-zh="${escapeAttr(heroZh.eyebrow)}">${inner}</p>`
    )
  }
  if (heroZh?.h1) {
    out = out.replace(/<h1>([\s\S]*?)<\/h1>/, (m, inner) =>
      `<h1 data-zh="${escapeAttr(heroZh.h1)}">${inner}</h1>`
    )
  }
  if (heroZh?.lead) {
    let replaced = false
    out = out.replace(/<p(\s+class="(?:lead)")?>([\s\S]*?)<\/p>/g, (m, cls, inner) => {
      if (replaced || m.includes('data-zh=') || m.includes('class="eyebrow"')) return m
      replaced = true
      return `<p${cls || ''} data-zh="${escapeAttr(heroZh.lead)}">${inner}</p>`
    })
  }

  // Auto-annotate standard headings (including inline <code>/<em>), tabs, chips & table headers matching TEXT_ZH.
  out = out.replace(
    /<(h1|h2|h3|th|button)(\b[^>]*)>((?:[^<]|<(?:code|em|strong|span)\b[^>]*>[\s\S]*?<\/(?:code|em|strong|span)>)+)<\/\1>/g,
    (full, tag, attrs, inner) => {
      if (/\bdata-zh=/.test(attrs) || /\bdata-zh=/.test(inner)) return full
      const trimmed = stripTags(inner)
      const zh = zhFor(trimmed)
      if (!zh || zh === trimmed) return full
      return `<${tag}${attrs} data-zh="${escapeAttr(zh)}">${inner}</${tag}>`
    }
  )
  return out
}

const SHELL_RESERVED_IDS = new Set(['main', 'nav', 'docs', 'local', 'language', 'theme', 'menu', 'toc-toggle'])

function renameCollidingIds(toc, body) {
  let out = body
  const remapped = new Map()
  for (const m of out.matchAll(/\bid="([^"]+)"/g)) {
    const id = m[1]
    if (SHELL_RESERVED_IDS.has(id)) remapped.set(id, `doc-${id}`)
  }
  for (const [oldId, newId] of remapped) {
    out = out
      .replaceAll(`id="${oldId}"`, `id="${newId}"`)
      .replaceAll(`href="#${oldId}"`, `href="#${newId}"`)
      .replaceAll(`aria-labelledby="${oldId}"`, `aria-labelledby="${newId}"`)
  }
  const fixedToc = toc.map(([id, en, zh]) => [remapped.get(id) || id, en, zh])
  return { toc: fixedToc, body: out }
}

function extractTocAndBody(mainInner, layout) {
  const toc = []
  let body = mainInner

  // 1. Strip & harvest <aside class="guide-aside">...</aside>
  const asideMatch = body.match(/<aside\b[^>]*class="[^"]*guide-aside[^"]*"[^>]*>([\s\S]*?)<\/aside>/i)
  if (asideMatch) {
    for (const m of asideMatch[1].matchAll(/<a\b[^>]*href="#([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const en = stripTags(m[2])
      toc.push([m[1], en, zhFor(en)])
    }
    body = body.replace(asideMatch[0], '')
  }

  // 2. Strip & harvest <nav class="syntax-index">...</nav>
  const synMatch = body.match(/<nav\b[^>]*class="[^"]*syntax-index[^"]*"[^>]*>([\s\S]*?)<\/nav>/i)
  if (synMatch) {
    for (const m of synMatch[1].matchAll(/<a\b[^>]*href="#([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const en = stripTags(m[2])
      toc.push([m[1], en, zhFor(en)])
    }
    body = body.replace(synMatch[0], '')
  }

  // 3. Fallback for reader pages without an explicit <aside> (e.g. kova/benchmarks)
  if (!toc.length && layout === 'reader') {
    for (const m of body.matchAll(
      /<section\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]{0,400}?<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi
    )) {
      const id = m[1]
      const attrs = m[2]
      const en = stripTags(m[3])
      const zhAttr = attrs.match(/\bdata-zh="([^"]+)"/i)?.[1]
      const zh = zhAttr ? stripTags(zhAttr) : zhFor(en)
      toc.push([id, en, zh])
    }
  }

  // Neutralize inner <header> and <article> tags so unified shell <header> sticky CSS & landmarks never collide.
  body = body
    .replace(/<header\b([^>]*)>/gi, '<div$1>')
    .replace(/<\/header>/gi, '</div>')
    .replace(/<article\b([^>]*)>/gi, '<div$1>')
    .replace(/<\/article>/gi, '</div>')
    .replace(/class="skip-link"/g, 'class="visually-hidden"')

  return { toc, body }
}

function wrapImportedHtml(project, slug, meta, rawHtml) {
  const mainMatch = rawHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
  if (!mainMatch) throw new Error(`Missing <main> in ${project}/${slug}/index.html`)

  const extracted = extractTocAndBody(mainMatch[1], meta.layout)
  const { toc, body: safeBody } = renameCollidingIds(extracted.toc, extracted.body)
  let body = rewriteLinks(safeBody, project, slug)
  body = injectBilingualTags(body, meta.heroZh)

  if (meta.zhBanner) {
    const banner = `<div class="doc-zh-callout" lang="zh-Hans">${meta.zhBanner}</div>`
    if (/<\/h1>/i.test(body)) {
      body = body.replace(/<\/h1>/i, `</h1>\n${banner}`)
    } else {
      body = banner + '\n' + body
    }
  }

  const currentPath = `/${project}/${slug}/`
  const p = projects[project]
  const backLink = `<a href="/${project}/" class="back">← ${p.name}</a>`
  const docBar = manuals(project, p.name, currentPath)
  const useReader = meta.layout === 'reader' && toc.length > 0

  const mainContent = useReader
    ? `${docBar}<div class="wrap reader">${contents(project, toc)}<article class="doc-imported" data-doc-project="${project}">${backLink}${body}</article></div>`
    : `${docBar}<div class="wrap doc-page"><article class="doc-imported doc-full" data-doc-project="${project}">${backLink}${body}</article></div>`

  const extraHead = `\n  <script src="/docs.js" defer></script>${meta.extraHead || ''}`

  return renderDocument({
    projectKey: project,
    currentPath,
    title: meta.title,
    desc: meta.desc,
    body: mainContent,
    extraHead,
  })
}

function buildFallbackPage(project, slug, meta) {
  const p = projects[project]
  const currentPath = `/${project}/${slug}/`
  const repoUrl = github(project) + (meta.githubPath ? `/blob/main/${meta.githubPath}`.replace(/\/blob\/main\/(.*\/)$/, '/tree/main/$1') : '')
  const docBar = manuals(project, p.name, currentPath)
  const body = `${docBar}<div class="wrap doc-page"><article class="doc-imported doc-full">
    <a href="/${project}/" class="back">← ${p.name}</a>
    <section class="chapter">
      <p class="eyebrow">${t(`${p.name} Reference Manual`, `${p.name} 参考文档`)}</p>
      <h1>${t(meta.title[0].replace(/\s+[—|]\s+\w+$/, ''), meta.title[1].replace(/\s+·\s+\w+$/, ''))}</h1>
      <p class="lead">${t(...meta.desc)}</p>
      <div class="callout callout-info">
        <strong>${t('Standalone build notice', '独立构建说明')}</strong>
        <p>${t(
          `This portal was built in standalone mode without a local <code>${project.toUpperCase()}_SITE_DIR</code> checkout. Full auto-generated reference content is bundled automatically during full &amp; CI builds.`,
          `当前站点在未提供本地 <code>${project.toUpperCase()}_SITE_DIR</code> 源码目录的独立模式下构建。完整自动生成的参考手册会在完整构建与 GitHub Pages CI 中自动打包集成。`
        )}</p>
      </div>
      <div class="actions">
        <a class="btn primary" href="/${project}/">${t(`Back to ${p.name} overview`, `返回 ${p.name} 概览`)}${icon('arrow')}</a>
        ${external(repoUrl, t('View source on GitHub', '在 GitHub 查看源码'))}
      </div>
    </section>
  </article></div>`

  return renderDocument({
    projectKey: project,
    currentPath,
    title: meta.title,
    desc: meta.desc,
    body,
  })
}

function buildChartsPage(chartFiles) {
  const currentPath = '/taut/charts/'
  const docBar = manuals('taut', 'Taut', currentPath)
  const chartCards = chartFiles.length
    ? chartFiles
        .map((f) => {
          const isAi = f.includes('ai')
          const captionEn = isAi
            ? 'Pure-Taut Multimodal & LLM Inference Benchmarks (Metal / CPU)'
            : 'CPU & Container Benchmarks: Taut -O3 vs C, Rust & Go'
          const captionZh = isAi
            ? '纯 Taut 多模态与大语言模型推理基准（Metal / CPU）'
            : 'CPU 与容器性能基准：Taut -O3 对照 C、Rust 与 Go'
          return `<figure class="chart-card">
            <figcaption><strong>${t(captionEn, captionZh)}</strong></figcaption>
            <img src="./${escapeText(f)}" alt="${escapeText(captionEn)}" loading="lazy">
          </figure>`
        })
        .join('\n')
    : `<div class="callout callout-info">
        <strong>${t('Benchmark SVG charts', '基准测试矢量图')}</strong>
        <p>${t(
          'Interactive SVG benchmark charts are copied automatically when <code>TAUT_SITE_DIR</code> is supplied. View live tabular data on the Taut overview page.',
          '当提供 <code>TAUT_SITE_DIR</code> 时会自动内嵌矢量基准图；也可以直接在 Taut 主页查看完整基准数据表。'
        )}</p>
      </div>`

  const body = `${docBar}<div class="wrap doc-page"><article class="doc-imported doc-full">
    <a href="/taut/" class="back">← Taut</a>
    <section class="chapter">
      <p class="eyebrow">${t('Benchmarks · SVG Charts', '性能基准 · 矢量图表')}</p>
      <h1>${t('Taut Benchmark Charts', 'Taut 性能基准图表')}</h1>
      <p class="lead">${t(
        'Reproducible CPU, container, and pure-Taut GPU/LLM inference charts generated directly from the Taut benchmark suite.',
        '直接由 Taut 基准测试套件生成的可复现 CPU、容器与纯 Taut GPU/LLM 推理性能图表。'
      )}</p>
      <div class="charts-gallery">${chartCards}</div>
      <div class="actions">
        <a class="btn primary" href="/taut/#benchmarks">${t('Back to benchmark tables', '返回基准数据表')}${icon('arrow')}</a>
        <a class="btn" href="/taut/ai-demo/">${t('Try Live Browser AI Demo', '体验浏览器 AI 演示')}${icon('arrow')}</a>
      </div>
    </section>
  </article></div>`

  return renderDocument({
    projectKey: 'taut',
    currentPath,
    title: ['Benchmark Charts — Taut', '性能基准图表 · Taut'],
    desc: [
      'SVG performance benchmark charts comparing Taut against C, Rust, Go, and native AI runtimes.',
      '对比 Taut 与 C、Rust、Go 及主流 AI 推理引擎的矢量性能基准图表。',
    ],
    body,
  })
}

async function dirExists(p) {
  try {
    return (await stat(p)).isDirectory()
  } catch {
    return false
  }
}

async function resolveSiteDir(envKey, defaultRel, root) {
  const override = process.env[envKey]
  if (override === '') return null
  if (override) {
    const abs = resolve(override)
    if (!(await dirExists(abs))) {
      throw new Error(`${envKey} points to missing directory: ${abs}`)
    }
    return abs
  }
  const sibling = resolve(root, defaultRel)
  if (await dirExists(sibling)) return sibling
  return null
}

async function writeOut(out, rel, content) {
  const dest = join(out, rel)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, content)
}

export async function buildWrappedReferenceDocs(root, out) {
  const tautDir = await resolveSiteDir('TAUT_SITE_DIR', '../../taut/site', root)
  const kovaDir = await resolveSiteDir('KOVA_SITE_DIR', '../../kova/site', root)

  if (!tautDir) console.error('No TAUT_SITE_DIR found. Emitting standalone fallback pages for /taut/* manuals.')
  if (!kovaDir) console.error('No KOVA_SITE_DIR found. Emitting standalone fallback pages for /kova/* manuals.')

  // 1. Wrap all Taut sub-pages (including readable docs/ guides & taut-lean)
  for (const [slug, meta] of Object.entries(TAUT_SUBPAGES)) {
    let html
    if (tautDir) {
      const srcPath = meta.srcFile ? join(tautDir, meta.srcFile) : join(tautDir, slug, 'index.html')
      const src = await readFile(srcPath, 'utf8')
      html = wrapImportedHtml('taut', slug, meta, src)
    } else {
      html = buildFallbackPage('taut', slug, meta)
    }
    await writeOut(out, `taut/${slug}/index.html`, html)
  }

  // Copy interactive 4-card Formal Verification showcase controller when present
  if (tautDir) {
    try {
      const showcaseSrc = join(tautDir, 'showcase.js')
      if ((await stat(showcaseSrc)).isFile()) {
        await cp(showcaseSrc, join(out, 'taut', 'showcase.js'))
      }
    } catch (e) {
      if (e.code !== 'ENOENT') throw e
    }
  }

  // Copy static assets for /taut/ai-demo/ (JS, Wasm, WGSL, JSON, sources/)
  if (tautDir && (await dirExists(join(tautDir, 'ai-demo')))) {
    const aiSrc = join(tautDir, 'ai-demo')
    const aiDest = join(out, 'taut', 'ai-demo')
    await mkdir(aiDest, { recursive: true })
    for (const entry of await readdir(aiSrc)) {
      if (entry === 'index.html') continue
      await cp(join(aiSrc, entry), join(aiDest, entry), { recursive: true })
    }
  }

  // Copy benchmark charts SVGs & emit unified /taut/charts/index.html
  const chartFiles = []
  if (tautDir && (await dirExists(join(tautDir, 'charts')))) {
    const chSrc = join(tautDir, 'charts')
    const chDest = join(out, 'taut', 'charts')
    await mkdir(chDest, { recursive: true })
    for (const entry of (await readdir(chSrc)).sort()) {
      if (entry.endsWith('.svg') || entry.endsWith('.png')) {
        await cp(join(chSrc, entry), join(chDest, entry))
        chartFiles.push(entry)
      }
    }
  }
  await writeOut(out, 'taut/charts/index.html', buildChartsPage(chartFiles))

  // 2. Wrap all 5 Kova sub-pages
  for (const [slug, meta] of Object.entries(KOVA_SUBPAGES)) {
    let html
    if (kovaDir) {
      const src = await readFile(join(kovaDir, slug, 'index.html'), 'utf8')
      html = wrapImportedHtml('kova', slug, meta, src)
    } else {
      html = buildFallbackPage('kova', slug, meta)
    }
    await writeOut(out, `kova/${slug}/index.html`, html)
  }

  // Copy Kova static non-HTML assets (og-card, release.json) without legacy CSS/JS
  if (kovaDir) {
    for (const asset of ['og-card.svg', 'og-card.png', 'release.json']) {
      try {
        await cp(join(kovaDir, asset), join(out, 'kova', asset))
      } catch (e) {
        if (e.code !== 'ENOENT') throw e
      }
    }
  }

  return { hasTautSource: Boolean(tautDir), hasKovaSource: Boolean(kovaDir) }
}
