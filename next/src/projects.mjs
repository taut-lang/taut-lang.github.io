import { readFileSync } from 'node:fs'
const releases = JSON.parse(readFileSync(new URL('../data/releases.json', import.meta.url), 'utf8'))
for (const project of ['taut', 'kova']) {
  if (!/^\d+\.\d+\.\d+(-[a-z0-9.-]+)?$/i.test(releases[project]))
    throw new Error('Check data/releases.json for ' + project)
}
if (!/^[a-f0-9]{40}$/.test(releases.tautKitRevision)) throw new Error('Invalid Kit commit')
export const percent = `pub alias Percent = Int where 0 <= self && self <= 100

pub pure fn remaining(used Percent) Percent {
    100 - used
}

pub fn main() Int {
    print(remaining(42))
    0
}`

const add = `module "math"

fn @add(i64, i64) -> (i64) cc(fast) {
entry(i64 %x, i64 %y):
    %sum = add.i64 %x, %y
    ret %sum
}`

export const projects = {
  taut: {
    name: 'Taut',
    role: ['Systems language', '系统编程语言'],
    intro: [
      'Zero-GC systems language whose compile-time proofs delete runtime checks and catch concurrency bugs before release.',
      '无 GC 的系统编程语言：用编译期证明删掉运行时检查，并在发版前拦住并发与内存缺陷。',
    ],
    metric: [
      'Pure-Taut compiler (3-stage DDC) · 1.33× proof-driven opts · 0 std/*.c',
      '纯 Taut 自举编译器（三阶段 DDC）· 1.33× 证明驱动优化 · 0 std/*.c',
    ],
    file: 'percent.taut',
    code: percent,
    version: releases.taut,
    try: `taut check percent.taut
taut run percent.taut`,
    result: [
      'Expect 58. Change 42 to 101 and run the check again to see E0410.',
      '应输出 58。把 42 改成 101，再次检查时会在调用处看到 E0410。',
    ],
    related: ['kova', 'keel', 'kit'],
  },
  kova: {
    name: 'Kova',
    role: ['Compiler backend', '编译器后端'],
    intro: [
      'Zero-LLVM optimizing backend, universal assembler (mod_asm) and native linker written in Pure Taut.',
      '纯 Taut 编写的零 LLVM 优化后端、通用汇编器（mod_asm）与原生链接器。',
    ],
    metric: [
      'Wave 19 (-96.0% sp_mem) · 4,232 Lean 4 (0 sorry) · 395/395 ISA proofs',
      'Wave 19（-96.0% 栈访存）· 4,232 Lean 4 零 sorry · 395/395 指令证明',
    ],
    file: 'add.kir',
    code: add,
    version: releases.kova,
    try: `kova check add.kir
kova run add.kir add 19 23
kova compile add.kir wasm32 add.wasm -O2`,
    result: [
      'The interpreter returns 42. The last command compiles the same function to add.wasm.',
      '解释器返回 42。最后一条命令把同一个函数编译成 add.wasm。',
    ],
    related: ['wasmvm', 'carve', 'gantry'],
  },
  carve: {
    name: 'Carve',
    role: ['C / C++ compiler', 'C / C++ 编译器'],
    intro: [
      'Compile C23 and C++26 via Kova with pre-optimization integer verification — no LLVM required.',
      '通过 Kova 编译 C23 与 C++26，在优化前检查整数契约，无需依赖 LLVM。',
    ],
    metric: [
      '140k-LOC sqlite3.c + libc++ · 1.67×–5.01× faster build vs. Clang 21',
      '原样编译 14 万行 sqlite3.c 与 libc++ · 编译比 Clang 21 快 1.67×–5.01×',
    ],
    file: 'tests/verify_c/pick.c',
    code: `int pick(int a, int b) {
    return a + 1 > a
        ? (a <= b ? a : b)
        : a;
}`,
    deps: 'Z3',
    build: `taut build cmd/carve/main.taut --backend kova --opt O2 -o carve
ln -s carve carve++`,
    try: `./carve -std=c23 -O2 tests/c_conformance/05_c23_features.c -o demo
./demo
./carve --verify-c -std=c17 --fn pick tests/verify_c/pick.c`,
    result: [
      'The C23 example prints a line starting with c23. Expect REFUTED on the last command. Adding 1 overflows when a is 2147483647.',
      'C23 示例会打印以 c23 开头的一行。最后一条命令应返回 REFUTED，因为 2147483647 加 1 会溢出。',
    ],
    related: ['kova', 'gantry', 'taut'],
  },
  gantry: {
    name: 'Gantry',
    role: ['Go compiler', 'Go 编译器'],
    intro: [
      'Compile Go packages, goroutines, channels and Plan 9 assembly to native binaries without installing Go.',
      '无需安装 Go 工具链，直接将 Go 包、协程、通道与 Plan 9 汇编编译为原生程序。',
    ],
    metric: [
      'Beats Go 1.27 on 14/19 workloads (6/6 conc & HTTP) · 51.8 ms cold build',
      '14/19 基准胜 Go 1.27（并发/HTTP 6/6 全胜）· 51.8 ms 冷构建',
    ],
    file: 'main.go',
    code: `package main

import "fmt"

func main() {
    ch := make(chan int)
    go func() { ch <- 42 }()
    fmt.Println(<-ch)
}`,
    build: String.raw`mkdir -p build
taut build runtime/rt_exports.taut --backend kova --lib static --no-runtime --opt O2 \
  --emit-kir build/gantry_rt.kir -o build/gantry_rt.a
kova check build/gantry_rt.kir
kova encode build/gantry_rt.kir build/gantry_rt.kbc
taut build cmd/gantry/main.taut --backend kova --opt O2 -o gantry`,
    try: `./gantry run tests/e2e/01_basic`,
    result: [
      'Look for 01_BASIC_PASS. The package exercises recursion, multiple return values and range loops.',
      '看到 01_BASIC_PASS 就跑通了。这个包会测试递归、多返回值和 range 循环。',
    ],
    related: ['p9ir', 'kova', 'carve'],
  },
  pivot: {
    name: 'Pivot',
    role: ['Python runtime', 'Python 运行时'],
    intro: [
      'Free-threaded Python 3.14t mounting official Lib/*.py, with Kova SIMD JIT and direct .taut imports.',
      '挂载官方 Lib/*.py 的自由线程 Python 3.14t，内置 Kova SIMD JIT 并支持直接导入 .taut。',
    ],
    metric: [
      '241.3× matmul_256 · 3.92× 4-thread scaling · 233 Lean 4 (0 sorry)',
      'matmul_256 提速 241.3× · 四线程 3.92× 扩展 · 233 Lean 4 零 sorry',
    ],
    file: 'squares.py',
    code: `def squares(n):
    total = 0
    for i in range(n):
        total += i * i
    return total

print(squares(10000))`,
    build: `taut build cmd/pivot/main.taut --backend kova --opt O2 -o pivot`,
    try: `./pivot -c 'print(sum(range(101)))'`,
    result: [
      'Expect 5050. Add --no-jit before -c to repeat the test in the interpreter.',
      '应输出 5050。在 -c 前加上 --no-jit，就可以用解释器再算一次。',
    ],
    related: ['taut', 'kova', 'wasmvm'],
  },
  wasmvm: {
    name: 'WasmVM',
    role: ['WebAssembly runtime', 'WebAssembly 运行时'],
    intro: [
      'Zero-GC WebAssembly Core 3.0, WASI P1/P2/P3 and threads runtime powered by a Tier-2 Kova JIT.',
      '无 GC 的 WebAssembly Core 3.0、WASI P1/P2/P3 与多线程运行时，内置二级 Kova JIT。',
    ],
    metric: [
      '259/259 Core 3.0 · 11/11 Sightglass vs. Wasmtime · CoreMark 52,503',
      '259/259 Core 3.0 · Sightglass 11/11 胜 Wasmtime · CoreMark 52,503',
    ],
    file: 'add.kir',
    code: add,
    build: `taut build --backend kova --opt O3 cmd/wasmvm -o wasmvm`,
    try: `kova compile add.kir wasm32 add.wasm -O2
./wasmvm inspect add.wasm
./wasmvm run --export add add.wasm 19 23`,
    sample: true,
    result: [
      'The export list includes add. The call returns 42 in the results array.',
      '导出列表里应有 add。调用后，results 数组里的返回值是 42。',
    ],
    related: ['kova', 'pivot', 'taut'],
  },
  keel: {
    name: 'Keel',
    role: ['Capability microkernel', '能力微内核'],
    intro: [
      'Zero-heap, tiered capability OS scaling from 3.88 KB 32-bit MCUs to a hardware-MMU microkernel for RISC-V & ARM.',
      '零堆分配的分层能力操作系统：从 3.88 KB 32 位 MCU 扩展至 RISC-V / ARM 硬件 MMU 微内核。',
    ],
    metric: [
      '10/10 QEMU images · 595 Lean 4 (0 sorry) · 97 pins · Red-Team 0C/0H/0M',
      '10/10 QEMU 镜像 · 595 Lean 4 零 sorry · 97 源码钉 · 红队 0C/0H/0M',
    ],
    file: 'ksh',
    code: `keel> help
keel> ls
keel> cat /proc/proofs
keel> halt`,
    deps: 'ld.lld · qemu-system-riscv64',
    build: `KEEL_ARCH=riscv64 taut run tools/boot_qemu/main.taut`,
    try: `KEEL_ARCH=riscv64 KEEL_INTERACTIVE=1 taut run tools/boot_qemu/main.taut`,
    result: [
      'At the keel> prompt, run ls or cat /proc/proofs. Type halt to exit.',
      '看到 keel> 提示符后，输入 ls 或 cat /proc/proofs。用 halt 退出。',
    ],
    related: ['taut', 'kova', 'kit'],
  },
  p9ir: {
    name: 'p9ir',
    role: ['Assembly translator', '汇编翻译器'],
    intro: [
      'Translate Go’s Plan 9 assembly across 6 architectures into Kova IR on top of kova/mod_asm.',
      '基于 kova/mod_asm，将六大架构的 Go Plan 9 汇编直接翻译为 Kova IR。',
    ],
    metric: [
      '297/297 (100%) Go 1.27 GOROOT .s · 200 Alive2 Z3 + 54 QF_ABV UNSAT',
      '297/297（100%）Go 1.27 标准库 .s · 200 Alive2 Z3 + 54 QF_ABV UNSAT',
    ],
    file: 'routines_riscv64.s',
    code: `#include "textflag.h"

TEXT ·ReverseBytes64(SB),NOSPLIT,$0-16
    MOV  x+0(FP), A0
    REV8 A0, A0
    MOV  A0, ret+8(FP)
    RET`,
    build: `taut build cmd/p9ir --backend kova -o p9ir`,
    try: `./p9ir translate examples/verify_equiv/routines_riscv64.s --arch riscv64 -o out.kir
kova check out.kir`,
    result: [
      'Open out.kir and look for ReverseBytes64 to see how the REV8 instruction translates.',
      '打开 out.kir，搜索 ReverseBytes64，就能看到 REV8 指令的翻译结果。',
    ],
    related: ['gantry', 'kova', 'kit'],
  },
  kit: {
    name: 'Taut Kit',
    repo: 'taut-kit',
    role: ['Shared libraries', '基础库'],
    intro: [
      'Ten shared Pure-Taut libraries for diagnostics, testing, LSP, formatting, receipts, kova_kbc and kova_sdk.',
      '十个纯 Taut 共享基础库，提供诊断、测试、LSP、格式化、证明收据、kova_kbc 与 kova_sdk。',
    ],
    metric: [
      '10 Pure-Taut libs (incl. kova_kbc + kova_sdk) · 105 Lean 4 (0 sorry) · 38/38 pins',
      '10 个纯 Taut 基础库（含 kova_kbc 与 kova_sdk）· 105 Lean 4 · 38/38 源码钉',
    ],
    file: 'taut.toml',
    code: `[dependencies]
taut_kit = { git = "https://github.com/taut-lang/taut-kit.git", rev = "${releases.tautKitRevision}" }`,
    build: 'taut test tests/unit_test.taut --backend kova',
    try: `taut build tools/doctest/main.taut --backend kova --opt O2 -o doctest
./doctest`,
    result: [
      'The runner extracts and tests examples from the documentation. To use the libraries, copy the dependency above into your project’s taut.toml.',
      '测试工具会提取文档中的示例并运行。在自己的项目中使用时，把上面的依赖加入 taut.toml。',
    ],
    related: ['taut', 'kova', 'p9ir'],
  },
}

const installer = 'https://raw.githubusercontent.com/taut-lang/taut/main/packaging/install'
const kovaUrl = `https://github.com/taut-lang/kova/releases/download/v${projects.kova.version}/kova-v${projects.kova.version}-`
const unixInstall = `curl -fsSL ${installer}.sh | sh
export PATH="$HOME/.taut/bin:$PATH"
taut --version`
const kovaInstall = (target) => `mkdir -p "$HOME/.local"
curl -fsSL "${kovaUrl}${target}.tar.gz" | tar -xz -C "$HOME/.local"
export PATH="$HOME/.local/bin:$PATH"
kova --version`

export const installers = {
  taut: {
    macOS: unixInstall,
    Linux: unixInstall,
    Windows: `irm ${installer}.ps1 | iex
taut --version`,
  },
  kova: {
    macOS: kovaInstall('universal-apple-darwin'),
    Linux: kovaInstall('$(uname -m)-unknown-linux-gnu'),
    Windows: String.raw`$arch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "aarch64" } else { "x86_64" }
Invoke-WebRequest -Uri "${kovaUrl}$arch-pc-windows-msvc.zip" -OutFile kova.zip
Expand-Archive kova.zip -DestinationPath "$env:USERPROFILE\.kova"
$env:Path = "$env:USERPROFILE\.kova\bin;$env:Path"
kova --version`,
  },
}
