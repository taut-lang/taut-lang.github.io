// Relative paths open the project's main branch. @ links point to the public manuals.
export const chapters = {
  taut: {
    intro: [
      'Taut is a zero-GC systems language with value semantics and progressive formal verification. Start with ordinary code: the compiler proves bounds and overflow safety automatically, deletes proven runtime checks, and lets you escalate to contracts, model checking, and Lean 4 receipts only where needed.',
      'Taut 是一门无 GC、值语义的系统编程语言，内建渐进式形式化验证。平时只管写普通代码：编译器自动推导越界与溢出安全并删掉多余运行时检查，需要时再按需加契约、并发模型检查与 Lean 4 独立复核。',
    ],
    design: ['Language and compiler architecture', '语言与编译器架构'],
    concepts: [
      [
        'Values and deterministic memory',
        '值语义与确定性内存',
        'Copy a record and update fields directly on the copy; the original stays intact. Perceus reference counting reuses uniquely owned buffers in place with zero GC pauses and zero lifetime annotations.',
        '复制记录后可直接修改副本字段，原值保持不变。Perceus 引用计数在独占时原地复用内存，既无 GC 停顿，也不必写生命周期标注。',
      ],
      [
        'Types, nominal IDs and contracts',
        '强名义类型与契约',
        'Zero-cost nominal type declarations (type Port = Int where ...) prevent mixing IDs or file descriptors, alias where clauses narrow ranges, @linear records stop double-consume, and @verify.gate enforces security checks — all erasing to 0 bytes at runtime.',
        '零成本名义 type 声明（type Port = Int where ...）防止混用 ID 或文件描述符，alias where 限定值域，@linear 杜绝重复消费或重复释放，@verify.gate 强制门禁校验——运行时全部擦除为 0 字节。',
      ],
      [
        'Proof-driven optimization',
        '证明驱动的代码优化',
        'Proven bounds and overflow facts delete runtime traps and feed tighter invariants to LLVM and Kova (up to 1.33× faster on contract-guarded kernels), double-checked by 64-bit QF_BV translation validation.',
        '已证的越界与溢出事实直接删掉运行时检查，并将更紧的值域交给 LLVM 与 Kova 优化（带契约热函数提速达 1.33×），再由 64 位 QF_BV 翻译验证兜底。',
      ],
      [
        'Pure-Taut compiler & minimal PAL',
        '纯 Taut 编译器与极简 PAL',
        'The self-hosting Pure-Taut compiler (taut-kernel and taut-compiler/{syntax,verify,mir,loader,lsp,driver}) passes 3-stage Thompson DDC (S1 == S2A == S2B), paired with a minimal C11 PAL (0 std/*.c).',
        '纯 Taut 自举编译器（taut-kernel 与 taut-compiler/{syntax,verify,mir,loader,lsp,driver}）通过三阶段 Thompson DDC（S1 == S2A == S2B），运行时收口为极简 C11 PAL（0 std/*.c）。',
      ],
      [
        'State machines, GPU and Wasm',
        '状态机、GPU 与 Wasm',
        'Write StateMachine.step once to run and exhaustively model-check it. Compile the same codebase with Kova, LLVM or Wasm32, or emit Metal, CUDA, SPIR-V and WGSL kernels with static shape checks.',
        '同一份 StateMachine.step 既可直接运行也可做穷举模型检查。同一源码可输出 Kova、LLVM 或 Wasm32，并支持带静态维度校验的 Metal、CUDA、SPIR-V 与 WGSL 内核。',
      ],
    ],
    recipes: [
      [
        'Value semantics',
        '值语义',
        'Copy a point and change only the copy. The two print calls return 2 and 9 without mutating start.',
        '复制一个坐标点，只改副本的横坐标。两次打印分别得到 2 和 9，原值不受影响。',
        `record Point {
    x Int
    y Int
}

pub fn main() Int {
    let start = Point { x = 2, y = 4 }
    var end = start
    end.x = 9
    print(start.x)
    print(end.x)
    0
}`,
        '/taut/playground/?example=value',
      ],
      [
        'Model checking',
        '模型检查',
        'From the Taut checkout, explore lease and quota transitions. Inspect the control cases to see which event sequence breaks the invariant.',
        '在 Taut 仓库中检查租约和配额的状态转换。对照故意引入错误的模型，查看哪组事件会破坏约束。',
        'taut modelcheck examples/protocols/fenced_lease.taut',
        'examples/protocols/fenced_lease.taut',
      ],
      [
        'GPU & ML',
        'GPU 与机器学习',
        'The first command deliberately multiplies 4×8 by 6×2. The inner dimensions disagree, so check reports E0440. Run the second example to compare a valid layer against its CPU result.',
        '第一条命令故意让 4×8 和 6×2 两个矩阵相乘。内维不一致，检查会报 E0440。第二条命令运行尺寸匹配的网络层，并与 CPU 结果核对。',
        `taut check examples/showcase/bad_nn_shape.taut
taut run examples/gpu/linear_relu.taut`,
        'examples/gpu/linear_relu.taut',
      ],
      [
        'Python',
        'Python 互操作',
        'From the Taut checkout, export the functions marked @ffi.export. Open dist/polyglot_quant_lib.pyi to see the Python signatures of fib_fast and vwap_delta.',
        '在 Taut 仓库中导出标有 @ffi.export 的函数。打开 dist/polyglot_quant_lib.pyi，可以看到 fib_fast 和 vwap_delta 的 Python 签名。',
        'taut build --export python --export-dir dist/ examples/showcase/polyglot_quant_lib.taut',
        'examples/showcase/polyglot_quant_lib.taut',
      ],
    ],
    checks: [
      [
        'L0 automatic safety',
        'L0 自动证明',
        'Zero-annotation interval and bitmask analysis proves bounds, non-zero divisors and overflow safety in milliseconds, audited by a zero-dependency Farkas/BV proof kernel.',
        '零注解区间与位掩码分析在毫秒内证出越界、除零与溢出安全，并由零外部依赖的 Farkas/BV 证明内核复核。',
        'examples/refinements/percent.taut',
      ],
      [
        'L1 contracts & Z3',
        'L1 契约与 Z3 求解',
        'Harder arithmetic, nominal type invariants and @verify.gate polarity escalate to Z3/cvc5 fail-closed: timeouts never pass, and every @llvm.assume is re-checked by Post-O2 QF_BV translation validation.',
        '复杂算术、名义 type 不变量与 @verify.gate 门禁自动交由 Z3/cvc5 失败关闭求解，超时不算通过，并经 Post-O2 QF_BV 翻译验证复查每一条 @llvm.assume。',
        'docs/formal-verification-best-practices.md',
      ],
      [
        'L2 model checking',
        'L2 并发模型检查',
        'BFS and Source-DPOR explore reachable interleavings directly over your real StateMachine.step code, printing the shortest failing trace when a race or deadlock exists.',
        'BFS 与 Source-DPOR 直接遍历真实 StateMachine.step 的可达交错状态，发现竞态或死锁时直接给出最短反例路径。',
        'examples/protocols/',
      ],
      [
        'L3 receipts & Lean 4',
        'L3 收据与 Lean 4 复核',
        'Export standalone zero-Mathlib Lean 4 theorems and SHA-256 receipts (taut verify-proofs --solver lean4), alongside 64-bit QF_BV MIR → KIR & MIR → LLVM translation validation.',
        '导出零 Mathlib 的独立 Lean 4 定理与 SHA-256 验证收据（taut verify-proofs --solver lean4），并配合 64 位 QF_BV MIR → KIR 与 MIR → LLVM 翻译验证。',
        'proofs/lean4/',
      ],
    ],
    cases: [
      [
        'Double-entry ledger',
        '复式记账',
        'Follow a transfer and check that the total stays constant.',
        '跟踪一次转账，检查账户总额是否守恒。',
        'examples/business/ledger_double_entry.taut',
      ],
      [
        'Embedded control',
        '嵌入式控制',
        'Trace a sensor reading through a PID controller.',
        '沿着传感器输入查看 PID 控制器如何计算输出。',
        'examples/showcase/embedded_sensor_pid.taut',
      ],
      [
        'Transformer on Metal',
        'Metal 上的 Transformer',
        'Compare FP16 decoding with a CPU reference.',
        '对照 CPU 参考实现检查半精度解码。',
        'examples/showcase/taut_transformer_mps.taut',
      ],
      [
        'Browser inference',
        '浏览器推理',
        'Run the AI example in a separate tab.',
        '在浏览器中试跑推理示例。',
        '/taut/ai-demo/',
      ],
      [
        'Compiler construction',
        '编译器开发',
        'Read a native backend written in Taut.',
        '阅读用 Taut 写成的编译后端。',
        '/kova/',
      ],
      [
        'Operating systems',
        '操作系统',
        'Boot the Keel microkernel in QEMU.',
        '在 QEMU 中启动 Keel 微内核。',
        '/keel/',
      ],
    ],
    docs: [
      ['Docs', '文档中心', '/taut/docs/'],
      ['Guide', '入门指南', '/taut/guide/'],
      ['Verification', '形式化验证', '/taut/verification/'],
      ['Syntax', '语法速查', '/taut/syntax/'],
      ['Language spec', '语言规范', '/taut/spec/', 'Spec'],
      ['Standard library', '标准库', '/taut/stdlib/', 'Stdlib'],
      ['Cookbook', '实用示例', '/taut/cookbook/'],
      ['taut-lean', 'taut-lean', '/taut/taut-lean/'],
      ['References', '参考资料', '/taut/references/'],
      ['AI demo', 'AI 演示', '/taut/ai-demo/'],
      ['VS Code', 'VS Code', 'packages/taut-vscode/'],
    ],
  },

  kova: {
    intro: [
      'Kova is a Pure-Taut compiler backend, universal assembler (mod_asm), and native linker with zero LLVM dependency. Wave 19 (v1.3.4) compiles KIR directly to native executables, shared libraries, Wasm32, and GPU shaders while cutting EH-heavy stack traffic by 96.0%.',
      'Kova 是纯 Taut 编写的零 LLVM 编译器后端、通用汇编器（mod_asm）与原生链接器。Wave 19（v1.3.4）可将 KIR 直接编译为原生程序、动态库、Wasm32 与 GPU 着色器，并在异常密集函数上削减 96.0% 栈访存。',
    ],
    design: ['From KIR to a binary', '从 KIR 到可执行文件'],
    concepts: [
      [
        'Block-parameter SSA & Wave 19 opts',
        '基本块参数 SSA 与 Wave 19 优化',
        'KIR uses typed block arguments instead of Phi nodes. Wave 19 (P11) adds EH-safe SROA/mem2reg/slot_dse, 256-slot frame coloring (-96.0% sp_mem, -94.2% frame bytes), and post-RA adrp CSE.',
        'KIR 用带类型的基本块参数取代 Phi 节点。Wave 19（P11）新增异常安全 SROA/mem2reg/slot_dse、256 槽位栈帧着色（-96.0% 栈访存、-94.2% 栈帧字节）与 post-RA adrp 公共子表达式消除。',
      ],
      [
        'Targets & Ring-2 mod_asm',
        '多架构目标与通用 mod_asm',
        'Separate encoders cover AArch64, x86-64, RISC-V (RV32/64), ARM32/Thumb-2, Xtensa and Wasm32. Ring-2 universal mod_asm assembles GNU, Plan 9 and hardware HAL assembly directly without Clang.',
        '内置 AArch64、x86-64、RISC-V（RV32/64）、ARM32/Thumb-2、Xtensa 与 Wasm32 编码器；Ring-2 通用 mod_asm 直接汇编 GNU、Plan 9 与内核 HAL，无需调用 Clang。',
      ],
      [
        'Zero-cc native linking',
        '零 cc 原生链接与调试信息',
        'Emits static/dynamic Mach-O (with built-in ad-hoc codesign), ELF64/32, PE32+, DWARF v5, CodeView C13, and WGSL/Metal/SPIR-V/PTX GPU shaders from a single self-hosted binary.',
        '单二进制直接写出静态/动态 Mach-O（内置 ad-hoc 签名）、ELF64/32、PE32+、DWARF v5、CodeView C13，以及 WGSL、Metal、SPIR-V 与 PTX 着色器。',
      ],
    ],
    recipes: [
      [
        'Binary KIR',
        '二进制 KIR',
        'Use the downloaded add.kir. Encode it as KBC, then call add through the reference interpreter. Expect 42.',
        '将下载的 add.kir 编码为 KBC，再用参考解释器调用 add，结果应为 42。',
        `kova encode add.kir add.kbc
kova run add.kbc add 19 23`,
        '/samples/add.kir',
      ],
      [
        'Object file',
        '目标文件',
        'Compile the same source to an ARM64 object. Inspect the symbol table to see one definition and no unresolved symbols.',
        '将同一份代码编译为 ARM64 目标文件。查看符号表，可以看到一个定义，没有未解析符号。',
        `kova compile add.kir aarch64 add.o -O2
kova inspect add.o`,
        'include/kova.h',
      ],
      [
        'Loop',
        '循环',
        'From the Kova checkout, run the loop with 100 as the first argument. The accumulator ends at 5050.',
        '在 Kova 仓库中以 100 为参数执行求和循环，累加器最终为 5050。',
        `kova check examples/sum_loop.kir --mode=strict
kova run examples/sum_loop.kir sum_to 100`,
        'examples/sum_loop.kir',
      ],
    ],
    checks: [
      [
        '4,232 Lean 4 proofs (0 sorry)',
        '4,232 条 Lean 4 零 sorry 定理',
        'Machine-checked Lean 4 theorems cover ISA encoders, binary object/CFI/SEH formats, f16/bf16/i128 math, optimizer rules and ELF64/BSS invariants — verified with standard axioms only.',
        '机器核验的 Lean 4 定理覆盖各架构编码器、目标文件与 CFI/SEH 格式、半精度与 128 位运算、优化规则及 ELF64/BSS 对齐不变量，仅依赖标准公理。',
        'verify/checker.taut',
      ],
      [
        '395/395 3-ISA encoder totality',
        '395/395 三架构编码器完备性证明',
        'Always-on fail-closed Track-C clobber verification plus 64-bit QF_BV Z3 proofs classify 100% of AArch64 (267), x86_64 (29) and RISC-V (99) encoders and verify emitter peepholes across all register aliases.',
        '常驻失败关闭的 Track-C 寄存器覆盖校验与 64 位 QF_BV Z3 证明覆盖 100% AArch64（267）、x86_64（29）与 RISC-V（99）编码器，并对全部寄存器别名验证窥孔重写。',
        'verify/equiv.taut',
      ],
      [
        '3-stage DDC & industry suites',
        '三阶段 DDC 自举与行业套件',
        'Passes live 3-stage Diverse Double-Compiling (S1 == S2A == S2B), finite 8-pack KISLE total coverage, abi-cafe C-ABI fuzzing, and 265,132 bit-exact TestFloat vectors.',
        '通过三阶段异构双编译自举（S1 == S2A == S2B）、8 目标包 KISLE 有限完备性检查、abi-cafe C-ABI 模糊测试与 265,132 组 TestFloat 精确浮点校验。',
        'tck/',
      ],
    ],
    cases: [
      [
        'Build a frontend',
        '开发语言前端',
        'Trace a small C frontend from source to KIR.',
        '从一份小型 C 前端追踪源码如何变成 KIR。',
        'examples/tiny_c_frontend/',
      ],
      [
        'Embed a compiler',
        '嵌入编译器',
        'Call libkova from C, Rust or Python.',
        '从 C、Rust 或 Python 调用 libkova。',
        'bindings/',
      ],
      [
        'Optimize a runtime',
        '优化运行时',
        'See where WasmVM hands off a hot function.',
        '查看 WasmVM 怎样交出热点函数。',
        '/wasmvm/',
      ],
    ],
    docs: [
      ['Getting started', '快速入门', '/kova/guide/'],
      ['Why Kova', '为什么做 Kova', '/kova/why/'],
      ['KIR spec', 'KIR 规范', '/kova/spec/'],
      ['CLI and C API', '命令行与 C 接口', '/kova/reference/'],
      ['Benchmarks', '完整基准', '/kova/benchmarks/'],
      ['Target packs', '目标包', 'docs/03-target-pack-and-hardware.md'],
      ['Cross compilation', '交叉编译', 'docs/08-cross-compilation-and-linking.md'],
    ],
  },

  carve: {
    intro: [
      'Carve compiles C23 and C++26 via Kova — compiling unmodified 140k-LOC sqlite3.c and upstream LLVM 21.1 libc++ without LLVM while beating Apple Clang 21.0 on 8/8 compile speeds (1.67×–5.01×) and 8/8 peak RSS (-26% to -60%).',
      'Carve 通过 Kova 编译 C23 与 C++26，无需 LLVM 即可原样编译 14 万行 sqlite3.c 与上游 LLVM 21.1 libc++，在 8/8 项编译速度（1.67×–5.01×）与 8/8 项峰值内存（-26% 至 -60%）全面胜过 Apple Clang 21.0。',
    ],
    design: ['Compiler stages', '编译过程'],
    concepts: [
      [
        'Full C23 & C++26 frontends',
        '完整 C23 与 C++26 前端',
        'Supports GNU/ISO C89–C23 and C++98–C++26 (concepts, modules, coroutines, RAII/Itanium EH, upstream LLVM 21.1 libc++). Verified on 220/220 c-testsuite, 256 c-torture, 224 g++.dg and unmodified sqlite3.c.',
        '支持 GNU/ISO C89–C23 与 C++98–C++26（concepts、模块、协程、RAII/Itanium 异常与上游 LLVM 21.1 libc++），通过 220/220 c-testsuite、256 c-torture、224 g++.dg 与原样 sqlite3.c。',
      ],
      [
        'Pre-optimization C verifier',
        '优化前 C 整数验证器',
        '--verify-c checks signed overflow and division contracts on typed C expressions before optimization, while compiler proofs cut Kova overflow traps by 46.5% (1,529 → 818).',
        '--verify-c 在优化前检查带类型 C 表达式的有符号溢出与除零契约；编译器自身的证明也将 Kova 溢出陷阱减少了 46.5%（1,529 → 818）。',
      ],
      [
        'Target layout & direct-ptr KIR',
        '目标布局与直接指针 KIR',
        'Struct padding, bitfields, Itanium vtables and ABI classification follow each target data model (including Win64 PE-COFF cross-compilation of sqlite3.c into a 989 KB .obj).',
        '结构体填充、位域、Itanium 虚表与调用约定严格对齐目标数据模型，并支持将 sqlite3.c 交叉编译为 989 KB Win64 PE-COFF 目标文件。',
      ],
    ],
    recipes: [
      [
        'Integer checks',
        '整数检查',
        'Run the positive controls for the failing pick example. The suite includes a division guarded against invalid input.',
        '运行与 pick 反例配套的正例。其中有一个除法函数，会先排除无效输入。',
        './carve --verify-c -std=c17 tests/verify_c/clean_int_suite.c',
        'tests/verify_c/clean_int_suite.c',
      ],
      [
        'C++20',
        'C++20',
        'Build the concepts and ranges parser with the C++ driver. Its output starts with rw05.',
        '用 C++ 驱动编译使用 concepts 和 ranges 的解析器，输出以 rw05 开头。',
        `./carve++ -std=c++20 -O2 tests/cxx_realworld/rw05_cxx20_concepts_ranges_parser.cpp -o query
./query`,
        'tests/cxx_realworld/rw05_cxx20_concepts_ranges_parser.cpp',
      ],
    ],
    checks: [
      [
        'C semantics (QF_BV)',
        'C 语义（QF_BV 位向量）',
        'The verifier models supported integer functions as fixed-width bit vectors. Signed overflow rules follow the selected standard and flags.',
        '验证器将支持的整数函数编码为定宽位向量，有符号溢出规则严格匹配所选语言标准与编译选项。',
        'verify_c/',
      ],
      [
        '14/14 protocol models',
        '14/14 协议模型检查',
        'Exhaustive models and fault controls check preprocessor hide-sets, #pragma pack stacks, linkage merging, C11 CAS, C++ RAII LIFO unwinding and __cxa_guard once-init.',
        '穷举模型与故障对照组覆盖宏防递归集、#pragma pack 栈、多单元链接、C11 原子 CAS、C++ RAII 异常析构与 __cxa_guard 单次初始化。',
        'proofs/protocols.taut',
      ],
      [
        '230 Lean 4 & 72 wired pins',
        '230 条 Lean 4 与 72 个已接入源码钉',
        '145 direct-production + 85 metatheory Lean 4 theorems (0 sorry), 72/72 wired @verify.pin kernels, and 58 nominal type + 31 @ffi.repr declarations.',
        '包含 145 条直出生产 + 85 条元理论 Lean 4 零 sorry 定理、72/72 全部接入调用图的 @verify.pin，以及 58 个名义 type 与 31 个 @ffi.repr 强类型声明。',
        'spec/carve_spec.taut',
      ],
    ],
    cases: [
      [
        'Build sqlite3 & cJSON',
        '编译 sqlite3 与 cJSON',
        'Compile unmodified 140k-LOC sqlite3.c and link multi-TU C libraries bit-exact vs. cc -O2.',
        '原样编译 14 万行 sqlite3.c 并链接多翻译单元 C 库，输出与 cc -O2 比特一致。',
        'tests/external/cjson/',
      ],
      [
        'Check portability',
        '检查可移植性',
        'Compare tests from different C standard modes.',
        '比较不同 C 标准模式的测试。',
        'tests/c_conformance/',
      ],
      [
        'Generate bindings',
        '生成绑定',
        'Read declarations through the header index.',
        '通过头文件索引读取声明。',
        'front/',
      ],
    ],
    docs: [
      ['Architecture & Conformance', '架构与兼容性', '/carve/conformance/', 'Conformance'],
      ['Standards Matrix', '标准测试矩阵', '/carve/conformance/#conformance'],
      ['Pre-Opt C Verifier', '优化前 C 验证器', '/carve/conformance/#verify-c'],
      ['CLI & Drivers', '命令行与驱动', '/carve/conformance/#cli'],
    ],
  },

  gantry: {
    intro: [
      'Gantry compiles Go packages, goroutines, channels, POSIX networking and Plan 9 assembly directly to native binaries via Kova — beating Stock Go 1.27.4 on 14/19 workloads (6/6 concurrency & HTTP) and ranking #1 in build speed and binary size.',
      'Gantry 通过 Kova 将 Go 包、协程、通道、POSIX 网络与 Plan 9 汇编直接编译为原生程序：在 14/19 项基准胜过 Go 1.27.4（并发与 HTTP 6/6 全胜），冷构建、增量构建与二进制体积均居六编译器之首。',
    ],
    design: ['Packages and runtime', '包与运行时'],
    concepts: [
      [
        'Go modules & conformance',
        'Go 模块与标准套件',
        'Reads go.mod, resolves multi-package imports and passes 500/500 CI $GOROOT/test (Go 1.24–1.27) and 1,447/1,616 full $GOROOT/test across 12 subdirectories without invoking the Go toolchain.',
        '原生解析 go.mod 与多包依赖，无需本地 Go 工具链即通过 500/500 CI $GOROOT/test（Go 1.24–1.27）与 1,447/1,616 全量 12 子目录测试。',
      ],
      [
        'Stackless goroutines & GC',
        '无栈协程与精准垃圾回收',
        'Channel waits suspend into compact typed frames, sweeping 6/6 concurrency & HTTP benchmarks against Go 1.27.4, LLGo, LLGo2, TinyGo and Marmot with 36–69 KB binaries.',
        '通道阻塞时将活跃状态存入紧凑协程帧，在 6/6 并发与 HTTP 基准中全面领先 Go 1.27.4、LLGo、LLGo2、TinyGo 与 Marmot，产物仅 36–69 KB。',
      ],
      [
        'Assembly and C interop',
        '汇编与 C 互操作',
        'p9ir lowers Plan 9 assembly alongside Go functions into the same KIR pipeline. C callbacks (such as qsort) run 5.71× faster than Stock Go with typed ABI wrappers.',
        'p9ir 将 Plan 9 汇编与 Go 函数一起降级到同一条 KIR 管线；带类型封装的 C 回调（如 qsort）比标准 Go 快 5.71×。',
      ],
    ],
    recipes: [
      [
        'Channels',
        '通道与 select',
        'Run the channel tests. The final line includes the sum of values transferred and the number of select operations.',
        '运行通道测试。最后一行打印传递的数值之和以及 select 的执行次数。',
        './gantry run tests/e2e/18_goroutines_channels_select',
        'tests/e2e/18_goroutines_channels_select/',
      ],
      [
        'Assembly',
        '混合汇编',
        'Build a package with architecture-specific assembly. The test compares assembly results against the Go implementation.',
        '构建包含平台专用汇编的包，测试会对照 Go 实现检查汇编的返回值。',
        './gantry run tests/e2e/22_plan9_asm_p9ir',
        'tests/e2e/22_plan9_asm_p9ir/',
      ],
      [
        'C callback',
        'C 回调',
        'Sort an array with qsort and a Go comparison function. Inspect the wrapper that carries its type across the call.',
        '用 qsort 和 Go 比较函数排序，查看函数签名如何传到 C 调用端。',
        './gantry run tests/e2e/06_c_interop_qsort',
        'tests/e2e/06_c_interop_qsort/',
      ],
    ],
    checks: [
      [
        '89 Lean 4 & 32 wired pins',
        '89 条 Lean 4 与 32 个已接入源码钉',
        '42 audited + 47 TautSpec Lean 4 theorems (0 sorry) cover type layout, GC pointer offsets and runtime invariants, backed by 32/32 live-wired @verify.pin and 0 runtime .ovf traps across 4 targets.',
        '42 条审计定理 + 47 条直出 TautSpec Lean 4 零 sorry 定理覆盖类型布局、GC 指针偏移与运行时不变量，配合 32/32 全部接入的 @verify.pin 与 4 目标零运行时溢出陷阱。',
        'layout/',
      ],
      [
        '22/22 concurrency models',
        '22/22 并发与 GC 模型检查',
        'taut modelcheck verifies Mutex3State, MtCoroLockState, auto-GC liveness progress, multi-alloc GC rooting and _longjmp shadow-frame unwinding — each paired with fault-injected negative controls.',
        'taut modelcheck 穷举验证三态互斥锁、多线程协程锁序、自动 GC 活性推进、多分配 GC 根保护与 _longjmp 栈帧回退，每项都配故障对照组。',
        'runtime/protocols.taut',
      ],
      [
        '6-compiler conformance',
        '六编译器兼容性与基准',
        'Separates language tests (1,447/1,616 $GOROOT/test) from stdlib manifests (84/179 test/std) so supported APIs and remaining gaps stay transparent.',
        '将语言测试（1,447/1,616 $GOROOT/test）与标准库清单（84/179 test/std）分开报告，已支持与待补齐的 API 一目了然。',
        'docs/CONFORMANCE.md',
      ],
    ],
    cases: [
      [
        'Local packages',
        '多包项目',
        'Follow imports across a Go module.',
        '追踪 Go 模块里的跨包导入。',
        'tests/e2e/11_multipkg/',
      ],
      [
        'Reflection',
        '反射与 JSON',
        'See how field tags affect JSON output.',
        '查看字段标签怎样影响 JSON 输出。',
        'tests/e2e/20_reflect_and_json/',
      ],
      [
        'Handwritten assembly',
        '手写汇编',
        'Inspect the translator used for .s files.',
        '查看处理 .s 文件的翻译器。',
        '/p9ir/',
      ],
    ],
    docs: [
      ['Conformance & Design', '兼容性与设计', '/gantry/conformance/', 'Conformance'],
      ['GOROOT & Stdlib', '标准套件矩阵', '/gantry/conformance/#conformance'],
      ['Go Runtime & GC', '运行时与 GC', '/gantry/conformance/#runtime'],
      ['CLI Reference', '命令行参考', '/gantry/conformance/#cli'],
    ],
  },

  pivot: {
    intro: [
      'Pivot is a free-threaded Python 3.14t runtime mounting unmodified official CPython 3.14 Lib/*.py, pairing an adaptive interpreter with a Kova SIMD/OSR JIT (up to 241.3× on matmul_256) and direct zero-copy .taut imports.',
      'Pivot 是直接挂载未修改 CPython 3.14 官方 Lib/*.py 的自由线程 Python 3.14t 运行时，结合自适应解释器、Kova SIMD/OSR 即时编译（matmul_256 最高提速 241.3×）与零拷贝 .taut 导入。',
    ],
    design: ['The execution engine', '执行引擎'],
    concepts: [
      [
        'Official Lib/*.py & bytecode',
        '官方 Lib/*.py 与字节码',
        'Mounts unmodified CPython 3.14 Lib/*.py (PEP 750/649/654, TaskGroup, threading, decimal, json) on a specializing stack VM with C-API 2D strided NdArray interop.',
        '直接挂载官方 CPython 3.14 Lib/*.py（支持 PEP 750/649/654、TaskGroup、threading、decimal 与 json），配合特化栈式虚拟机与二维跨步 NdArray C-API 互操作。',
      ],
      [
        'Kova SIMD & OSR JIT',
        'Kova SIMD 与栈上替换 JIT',
        'Hot loops lower through libkova into 4×v128 FMA + bounds-eliminated ARM64/x64 machine code (238.4×–241.3× on plain-list matmul_256) with instant deoptimization back to the interpreter.',
        '热点循环经 libkova 编译为 4×v128 FMA 与越界消除后的原生机器码（普通列表 matmul_256 提速 238.4×–241.3×），类型假设变化时即时退回解释器。',
      ],
      [
        'Free threading & DEF-127 QSBR lock',
        '无 GIL 并发与 DEF-127 四重锁',
        'True multi-core threads scale 3.92× across 4 cores without a GIL. Deferred reclamation is locked down by quantified 256-slot QSBR invariants, @linear QsbrLockGuard and @verify.gate spawn checks.',
        '真正的多核自由线程在 4 核上扩展 3.92×。延迟内存回收由全称量化 256 槽位 QSBR 不变量、@linear 锁守卫与 @verify.gate 线程创建门禁共同锁死。',
      ],
    ],
    recipes: [
      [
        'JIT on and off',
        '对照执行',
        'Compute the sum of the first hundred squares starting at zero. Both calls should return 328350.',
        '分别用默认模式和解释器累加 0 到 99 的平方，两次结果都应为 328350。',
        `./pivot -c 'print(sum(i*i for i in range(100)))'
./pivot --no-jit -c 'print(sum(i*i for i in range(100)))'`,
        'vm/',
      ],
      [
        'Taut module',
        '导入 Taut',
        'Expose the example directory on Python’s search path and import auto_vec. Pivot compiles its public functions and caches the wrapper for later imports.',
        '将示例目录加入 Python 模块搜索路径，再导入 auto_vec。Pivot 会编译其中的公开函数并缓存包装代码。',
        `./pivot -c 'import sys; sys.path.insert(0, "tests/taut_auto"); import auto_vec; print(auto_vec)'`,
        'tests/taut_auto/auto_vec.taut',
      ],
    ],
    checks: [
      [
        '0 E0412 & 233 Lean 4 proofs',
        '37 文件 0 E0412 与 233 条 Lean 4',
        'All 37 runtime files pass unified D-08 checked overflow verification with 0 E0412 diagnostics across 4 targets; 233 Lean 4 theorems (119 direct abi/core.taut + 114 metatheory, 0 sorry) and 6/6 wired @verify.pin guard object layout.',
        '全部 37 个运行时文件在 4 目标下以 0 E0412 通过默认统一 D-08 溢出与转换检查；233 条 Lean 4 零 sorry 定理（119 直出 + 114 元理论）与 6/6 已接入源码钉锁死对象布局。',
        'abi/core.taut',
      ],
      [
        '12/12 NoGIL protocol models',
        '12/12 无 GIL 并发模型',
        'Model checks cover biased refcounting, canonical dual-lock ordering, full-256-slot QSBR detach-before-unlock teardown (DEF-127), spawn gating and JIT deopt handoff — paired with 7 fault controls.',
        '模型检查覆盖偏置引用计数、规范双锁顺序、全 256 槽位 QSBR 解锁前摘链（DEF-127）、线程创建门禁与 JIT 退优化交接，并配 7 个故障对照组。',
        'proofs/nogil_protocols.taut',
      ],
      [
        'Official CPython 3.14 tests',
        '官方 CPython 3.14 测试与边界',
        'Runs unmodified CPython 3.14 Lib/test suites alongside 52/52 Py3.14t conformance tests; check docs/CONFORMANCE.md for C-extension slots and modules still in progress.',
        '直接运行官方 CPython 3.14 Lib/test 套件与 52/52 Py3.14t 兼容测试；仍在补齐的 C 扩展槽位与模块清单见 docs/CONFORMANCE.md。',
        'README.md',
      ],
    ],
    cases: [
      [
        'Numerical code',
        '数值计算',
        'Move a dot product to Taut while sharing buffers.',
        '用共享缓冲区把点积交给 Taut。',
        'tests/taut_auto/auto_vec.taut',
      ],
      [
        'Extension modules',
        '扩展模块',
        'Inspect the initialization of a native module.',
        '查看原生扩展的初始化过程。',
        'tests/cext/',
      ],
      [
        'JIT internals',
        '即时编译实现',
        'Follow a Python loop into Kova IR.',
        '跟踪 Python 循环如何转换为 Kova IR。',
        'jit/',
      ],
    ],
    docs: [
      ['Conformance & JIT', '兼容性与 JIT', '/pivot/conformance/', 'Conformance'],
      ['Py3.14t & Lib/*.py', '官方标准库矩阵', '/pivot/conformance/#conformance'],
      ['Kova SSA-SSOT JIT', 'Kova SSA-SSOT JIT', '/pivot/conformance/#jit'],
      ['.taut & C-API', '.taut 与 C-API', '/pivot/conformance/#interop'],
    ],
  },

  wasmvm: {
    intro: [
      'WasmVM is a zero-GC WebAssembly Core 3.0 (259/259), WASI Preview 1/2/3, and wasi-threads runtime written in Taut. Its Tier-2 Kova JIT sweeps Wasmtime 11/11 on Sightglass and scores 52,503 on CoreMark at 2.67 MiB RSS.',
      'WasmVM 是纯 Taut 编写的无 GC WebAssembly Core 3.0（259/259）、WASI Preview 1/2/3 与多线程运行时。二级 Kova JIT 在 Sightglass 11/11 全胜 Wasmtime，CoreMark 跑分 52,503 且峰值 RSS 仅 2.67 MiB。',
    ],
    design: ['Module lifecycle', '模块生命周期'],
    concepts: [
      [
        '100% Core 3.0 validation',
        '100% Core 3.0 规范校验',
        'Passes all 12 official WebAssembly spec suites (404/404 scripts, 82,374 assertions) including GC, memory64, multi-memory, exception-handling, tail-call, relaxed-simd and threads.',
        '完整通过 12/12 官方 WebAssembly 规范套件（404/404 脚本、82,374 断言），涵盖 GC、memory64、多内存、异常处理、尾调用、relaxed-simd 与多线程。',
      ],
      [
        'Tier-1 & Tier-2 Kova JIT',
        '一级与二级 Kova JIT',
        'Combines a portable register interpreter, unified ARM64 JIT with persistent .twc caching, and a Tier-2 Kova optimizing JIT that beats Wasmtime 11/11 on Sightglass and 52,503 on CoreMark.',
        '融合可移植寄存器解释器、带 .twc 持久化缓存的 ARM64 JIT 与二级 Kova 优化 JIT，在 Sightglass 11/11 胜 Wasmtime、CoreMark 达 52,503。',
      ],
      [
        'WASI P1 / P2 / P3 & threads',
        'WASI P1/P2/P3 与多线程',
        'Passes 72/72 official WASI P1, 15/15 wasi-threads on real OS threads, and 153/155 upstream Wasmtime P2/P3 components (100% of all non-mock async FS, sockets and HTTP/1.1 servers).',
        '通过 72/72 官方 WASI P1、15/15 真多线程 wasi-threads 与 153/155 上游 Wasmtime P2/P3 组件（覆盖全部非模拟异步文件、套接字与 HTTP/1.1 服务）。',
      ],
    ],
    recipes: [
      [
        'Check a module',
        '校验模块',
        'Use the add.wasm built above. Validate it under Core 3 and find add in its export list.',
        '使用上一步生成的 add.wasm。按 Core 3 校验模块，再从导出列表中找到 add。',
        `./wasmvm validate --profile core3 add.wasm
./wasmvm inspect add.wasm`,
        'binary/',
      ],
      [
        'Compare engines',
        '对照引擎',
        'Pass the same two integers to both backends. Compare the result value and the backend selected by each run. Native mode needs a supported host.',
        '让两种后端接收相同的整数，比较返回值和实际使用的后端。原生模式需要受支持的主机。',
        `./wasmvm run --backend interpreter --export add add.wasm 19 23
./wasmvm run --backend native --export add add.wasm 19 23`,
        'engine/execute/',
      ],
    ],
    checks: [
      [
        'Specification parity',
        '规范测试一致性',
        'All 82,374 spec assertions produce identical results whether WasmVM itself is compiled with Kova -O3 or LLVM -O3.',
        '无论 WasmVM 本身由 Kova -O3 还是 LLVM -O3 构建，全部 82,374 项规范断言结果完全一致。',
        'README.md',
      ],
      [
        'Runtime protocols',
        '运行时并发协议',
        'Model checks cover JIT code retirement, garbage collection, futex thread wakeups and P3 stream backpressure, each paired with a deliberately faulty control.',
        '模型检查覆盖 JIT 代码回收、垃圾回收、futex 线程唤醒与 P3 流背压，每项均配故意注入缺陷的对照组。',
        'protocols/protocols.taut',
      ],
      [
        'Verification receipt',
        '验证记录与强类型',
        'Uses zero-cost nominal type indices and emits a machine-readable verification receipt kept strictly separate from benchmark results.',
        '全引擎采用零成本名义 type 索引，并输出机器可读的验证收据，与性能基准严格分开汇报。',
        'docs/verification.receipt.json',
      ],
    ],
    cases: [
      [
        'Embed a VM',
        '嵌入虚拟机',
        'Create an engine and link host functions.',
        '创建引擎并链接宿主函数。',
        'vm/',
      ],
      [
        'Run a CLI',
        '运行命令行程序',
        'Read the WASI Preview 1 implementation.',
        '阅读 WASI Preview 1 的接口实现。',
        'wasi/preview1/',
      ],
      [
        'Build a guest',
        '构建模块',
        'Generate Wasm from a small KIR function.',
        '用 KIR 函数生成 Wasm 文件。',
        '/kova/',
      ],
    ],
    docs: [
      ['Architecture', '架构与验证', '/wasmvm/architecture/'],
      ['5-Tier Engines', '五层执行引擎', '/wasmvm/architecture/#engines'],
      ['Core 3.0 & WASI', '规范与 WASI 矩阵', '/wasmvm/architecture/#conformance'],
      ['CLI & Embedding', '命令行与嵌入', '/wasmvm/architecture/#cli-embed'],
    ],
  },

  keel: {
    intro: [
      'Keel v0.4.0 is a zero-heap tiered capability OS scaling from 3.88 KB 32-bit MCUs (keel-mcu32) and 64-bit bare-metal flat images (keel-bare) to a full hardware-MMU microkernel (keel-micro) with interactive ksh — 0 Python/C/Shell tools, 70/30 formal Pure-Taut arch/, 10/10 QEMU images, and Red-Team 0C/0H/0M.',
      'Keel v0.4.0 是零堆分配的分层能力操作系统，从 3.88 KB 32 位 MCU（keel-mcu32）与 64 位无 MMU 镜像（keel-bare）平滑扩展至带交互命令行 ksh 的硬件 MMU 微内核（keel-micro）：零 Python/C/Shell 脚本、70/30 形式化纯 Taut arch/ 层、10/10 QEMU 启动与红队 0C/0H/0M。',
    ],
    design: ['Inside the kernel', '内核结构'],
    concepts: [
      [
        'W^X MMU & zero heap',
        'W^X 硬件页表与零堆内存',
        'Enforces @mem.no_heap (0 heap allocs, 0 undefined ELF symbols) across both kernel and user shell, running real 3-level Sv39 and EL1 Stage-1 W^X/PXN/UXN translation.',
        '内核与用户态命令行全程启用 @mem.no_heap（0 堆分配、0 未定义 ELF 符号），真实开启 Sv39 与 EL1 Stage-1 三级 W^X/PXN/UXN 硬件页表。',
      ],
      [
        'Capabilities & verified RamFS',
        '能力句柄与防穿越 RamFS',
        'Every console, RamFS and IPC operation checks unforgeable capability tokens across real M→S→U / EL1→EL0 ring drops; RamFS paths carry Lean 4 CWE-22 traversal proofs.',
        '每次控制台、RamFS 与 IPC 系统调用均在真实用户态/内核态切换中核验不可伪造的能力句柄；RamFS 路径解析附带 Lean 4 防路径穿越（CWE-22）定理。',
      ],
      [
        'Zero-Clang native toolchain',
        '零 Clang 纯 Taut 构建链',
        'All build, ELF64 symbol gating, QEMU boot and Lean 4 audit tools are Pure Taut; arch/{riscv64,aarch64}/hal.S assembles directly via kova as in ~2 ms with zero Clang.',
        '构建、ELF64 零未定义符号门禁、QEMU 启动与 Lean 4 审计工具 100% 纯 Taut；两套架构汇编 HAL 由 kova as 在约 2 毫秒内直接汇编，无需 Clang。',
      ],
    ],
    recipes: [
      [
        'Processes & exploit audit',
        '进程与安全自检',
        'At the keel> prompt, inspect tasks, frames and capabilities, then run audit to watch the kernel reject 8 live hostile probes from U-mode/EL0.',
        '在 keel> 提示符后查看进程、物理页与能力句柄，再运行 audit 实时测试内核拦截 8 项用户态恶意越权探针。',
        `ps
mem
caps
audit`,
        'user/ksh.taut',
      ],
      [
        'IPC and files',
        '通信与文件',
        'Run one round trip, read the welcome file and check the build’s proof summary. End the QEMU session with halt.',
        '完成一次进程间通信，读取欢迎文件，再查看本次构建的证明摘要。用 halt 结束会话。',
        `ipc
ls
cat /etc/motd
cat /proc/proofs
halt`,
        'kernel/ipc.taut',
      ],
      [
        'AArch64',
        'AArch64',
        'With qemu-system-aarch64 installed, boot the second target from the repository root with Zero-Clang Kova.',
        '安装 qemu-system-aarch64 后，在仓库根目录用零 Clang Kova 一键构建并启动 AArch64 目标。',
        'KEEL_ARCH=aarch64 taut run tools/boot_qemu/main.taut',
        'tools/boot_qemu/',
      ],
    ],
    checks: [
      [
        'Red-Team 0C/0H/0M & 97 pins',
        '独立红队 0C/0H/0M 与 97 源码钉',
        'Zero-heap checking, ELF32/ELF64 0-undefined-symbol gating, and 97/97 strict-wired @verify.pin specs (incl. ring_submit_classify) closed every Red-Team finding (KEEL-01..07) to 0 Critical / 0 High / 0 Medium.',
        '零堆检查、ELF32/ELF64 零未定义符号门禁与 97/97 严格接入调用图的 @verify.pin（含 ring_submit_classify）闭环全部红队发现（KEEL-01..07），达成 0 严重 / 0 高危 / 0 中危。',
        'kernel/frame.taut',
      ],
      [
        '32/32 kernel model checks',
        '32/32 内核状态机模型',
        '16 safety models + 16 fault-injected negative controls exhaustively check CSpace, frames, MCS SchedContext, SharedRing R1–R3 MPSC typestate & SQ/CQ, IPC deadlock-freedom, MMU W^X, syscall gates, RamFS CWE-22 and user fault isolation.',
        '16 个安全模型 + 16 个故障对照组穷举覆盖能力空间、页帧分配、MCS 调度预算、SharedRing R1–R3 线性 MPSC 与 SQ/CQ、IPC 无死锁、MMU W^X、系统调用门禁、RamFS 与用户态异常隔离。',
        'tests/',
      ],
      [
        '595/595 Lean 4 (0 sorry)',
        '595/595 Lean 4 零 sorry 证明',
        'Audited direct-production Lean 4 proofs (87 RV64 + 87 AArch64 + 421 KeelMetatheory covering 216/216 obligations per target, 0 stripped) verify PTE bitfields, SharedRing wrap-safe FIFO & SQ/CQ observation sufficiency, capability attenuation, ROMFS XIP and IPC routing with standard axioms only.',
        '审计通过的直出生产 Lean 4 证明（87 RV64 + 87 AArch64 + 421 元理论，每目标完整覆盖 216/216 义务、0 跳过）核验页表位域、SharedRing 32 位回绕 FIFO 与 SQ/CQ 观测充分性、能力衰减、XIP ROMFS 与 IPC 路由，仅依赖标准公理。',
        'proofs/lean4/',
      ],
    ],
    cases: [
      [
        'Boot',
        '启动流程',
        'Follow control into the Taut kernel.',
        '沿启动流程进入 Taut 内核。',
        'kernel/boot.taut',
      ],
      [
        'RamFS',
        '内存文件系统',
        'Follow a read from the shell to a file.',
        '跟踪命令行的一次文件读取。',
        'kernel/ramfs.taut',
      ],
      [
        'Porting',
        '架构移植',
        'Compare the two hardware abstraction layers.',
        '对照两个架构的硬件抽象层。',
        'arch/',
      ],
    ],
    docs: [
      ['Architecture', '架构总览', '/keel/architecture/'],
      ['3-Tier Budgets', '三档位体积', '/keel/architecture/#tiers'],
      ['SharedRing R1–R3', 'SharedRing R1–R3', '/keel/architecture/#shared-ring'],
      ['ksh & QEMU', 'ksh 与 QEMU', '/keel/architecture/#ksh-qemu'],
    ],
  },

  p9ir: {
    intro: [
      'p9ir translates Go’s Plan 9 assembly across 6 architectures into Kova IR on top of kova/mod_asm — covering 297/297 (100%) Go 1.27.4 GOROOT/src .s files with 200/200 Alive2 Z3 and 54/54 dual-implementation QF_ABV UNSAT equivalence proofs.',
      'p9ir 直接构建在 kova/mod_asm 之上，将 6 大架构的 Go Plan 9 汇编翻译为 Kova IR：完整覆盖 297/297（100%）Go 1.27.4 标准库 .s 文件，并配 200/200 Alive2 Z3 与 54/54 双实现 QF_ABV UNSAT 等价证明。',
    ],
    design: ['Translation', '翻译过程'],
    concepts: [
      [
        'Powered by kova/mod_asm',
        '复用 kova/mod_asm 解析前端',
        'Consumes Kova’s Ring-2 universal assembler directly via a thin adapter (-1,916 net LOC), keeping Go build tags, macros, symbol names and frame offsets intact across all 6 arches.',
        '通过薄适配层直接复用 Kova Ring-2 通用汇编前端（净删 1,916 行），完整保留 6 大架构下的 Go 构建标签、宏、符号名与栈帧偏移。',
      ],
      [
        'Declarative OpSpec shapes',
        '声明式操作数形式表',
        'A single-source OpSpec table matches all 1,546 (opcode, operand-shape) forms in Go 1.27.4 GOROOT/src so register moves, indexed loads and SIMD ops lower unambiguously to KIR.',
        '单一真相 OpSpec 表匹配 Go 1.27.4 标准库全部 1,546 种（操作码，操作数形式），确保寄存器传送、寻址加载与 SIMD 指令无歧义降级为 KIR。',
      ],
      [
        '6 architectures, 38 nominal IDs',
        '六大架构与 38 个强名义类型',
        'Supports arm64, amd64, 386, riscv64, arm and wasm with zero-cost nominal type register/offset/flag IDs preventing cross-arch operand mixups.',
        '支持 arm64、amd64、386、riscv64、arm 与 wasm，并用 38 个零成本名义 type 寄存器、偏移与标志类型防止跨架构操作数混用。',
      ],
    ],
    recipes: [
      [
        'Check one file',
        '检查单个文件',
        'Select the architecture of the input file, even on a different host. Check prints the function count and the amount of KIR generated.',
        '按输入文件选择架构，无需和宿主相同。检查结果包含函数数目和生成的 KIR 指令数。',
        './p9ir check examples/verify_equiv/routines_amd64.s --arch amd64',
        'examples/verify_equiv/routines_amd64.s',
      ],
      [
        'Compare results',
        '检查等价性',
        'With Z3 installed, compare the RISC-V translation of Compare8 with the reference KIR. An unsat result rules out a difference under the encoded conditions.',
        '安装 Z3 后，将 Compare8 的 RISC-V 译文与参考 KIR 比较。若返回 unsat，表示在编码的条件下找不到使两者结果不同的输入。',
        `./p9ir translate examples/verify_equiv/routines_riscv64.s --arch riscv64 --tv -o tv.kir
kova verify-equiv examples/verify_equiv/go_reference.kir tv.kir --fn Compare8 --out eq.smt2
z3 eq.smt2`,
        'examples/verify_equiv/go_reference.kir',
      ],
    ],
    checks: [
      [
        '100% Go 1.24–1.27 scan',
        '100% Go 1.24–1.27 全库扫描',
        'Scans all 1,159 untouched GOROOT/src .s files across Go 1.24–1.27 (297/297 in Go 1.27.4, 74,510 instructions, 0 traps).',
        '全量扫描 Go 1.24–1.27 共 1,159 个未修改标准库 .s 文件（Go 1.27.4 达 297/297、74,510 条指令、0 异常）。',
        'core/opspec.taut',
      ],
      [
        '200 Alive2 Z3 proofs',
        '200 项 Alive2 64 位 Z3 证明',
        'Proves translated KIR bit-exact against pure-Go reference KIR via kova verify-equiv + Z3 across integer, bit-manipulation and memory routines.',
        '通过 kova verify-equiv 与 Z3 证明翻译产出的 KIR 与纯 Go 参考实现在整数、位运算与内存例程上比特等价。',
        'core/kir_builder.taut',
      ],
      [
        '54/54 dual-impl QF_ABV UNSAT',
        '54/54 双实现 QF_ABV UNSAT',
        'Independent dual-implementation QF_ABV equivalence checking against plan9asm caught 12 real ISA bugs (DEF-30/31) and now passes 54/54 UNSAT (954 ops × 34,536 vectors, 0 mismatches).',
        '对照 plan9asm 的双实现 QF_ABV 等价检查曾揪出 12 个真实指令语义缺陷（DEF-30/31），现全部 54/54 UNSAT（954 操作 × 34,536 向量零差异）。',
        'examples/verify_equiv/',
      ],
    ],
    cases: [
      [
        'Scan GOROOT',
        '扫描标准库',
        'Use p9ir scan on a Go source directory.',
        '用 p9ir scan 统计 Go 源码目录。',
        'cmd/p9ir/',
      ],
      [
        'Add an instruction',
        '添加指令',
        'Compare lowering rules across architectures.',
        '比较不同架构的转换规则。',
        'arch/',
      ],
      [
        'Build a Go package',
        '构建 Go 包',
        'See how Gantry consumes the translation.',
        '查看 Gantry 如何使用翻译结果。',
        '/gantry/',
      ],
    ],
    docs: [
      ['Architecture', '架构设计', '/p9ir/architecture/'],
      ['6-Arch Coverage', '六架构覆盖', '/p9ir/architecture/#coverage'],
      ['Alive2 & QF_ABV', '等价证明', '/p9ir/architecture/#proofs'],
      ['ABI & CLI', 'ABI 与用法', '/p9ir/architecture/#abi-usage'],
    ],
  },

  kit: {
    intro: [
      'Taut Kit is the shared Pure-Taut foundation across all Taut-Lang compilers and tools (0 C/Python/Rust glue). One taut.toml entry gives you 10 verified libraries including pure zero-OS kova_kbc and cross-OS kova_sdk with libkova FFI and W^X JIT publishing.',
      'Taut Kit 是贯穿全生态编译器与开发工具的纯 Taut 共享基础库（零 C/Python/Rust 胶水）。一条 taut.toml 依赖即可导入 10 个经验证模块，含零 OS 纯二进制编码库 kova_kbc 及跨平台 libkova FFI 与 W^X JIT 发布库 kova_sdk。',
    ],
    design: ['Using the libraries', '库的组织方式'],
    concepts: [
      [
        'Diagnostics, CLI & LSP',
        '诊断、命令行与编辑器',
        'diag (SourceMap + SARIF v2.1.0), cli_kit (std.os.args.argv), lsp_kit (JSON-RPC 2.0 + proof-goal notifications) and fmt_lint (Wadler-Lindig pretty printer) power every compiler in the ecosystem.',
        'diag（SourceMap 与 SARIF v2.1.0）、cli_kit（跨平台 argv）、lsp_kit（JSON-RPC 2.0 与证明目标推送）及 fmt_lint（Wadler-Lindig 排版）为生态各编译器共用。',
      ],
      [
        'Testing, benchmarks & receipts',
        '测试、基准与 D-53 收据',
        'testkit extracts Markdown/comment DocTests, benchkit verifies checksums alongside timings, and verifykit audits cryptographic source pins, Lean 4 workspaces and strict D-53 receipts.',
        'testkit 自动提取 Markdown/注释文档测试，benchkit 在计时同时核对校验和，verifykit 统一审计源码词法钉、Lean 4 工作区与严格分层 D-53 收据。',
      ],
      [
        'Coroutines, kova_kbc & kova_sdk',
        '协程、kova_kbc 与 kova_sdk',
        'coro_kit packs stackless coroutine frames with GC pointer prefixes; kova_kbc emits .kbc v1 binary SSA IR with zero OS/FFI dependencies and read-only SSA views; kova_sdk adds libkova FFI and W^X JIT publishing.',
        'coro_kit 自动打包带 GC 指针前缀的无栈协程帧；kova_kbc 零 OS/FFI 构建 .kbc v1 二进制 SSA IR 与只读视图；kova_sdk 在其上提供 libkova FFI 与 W^X JIT 发布。',
      ],
    ],
    recipes: [
      [
        'KIR builder',
        '生成 KIR',
        'Inside the Kit checkout, create a function that returns its first argument and inspect the resulting instruction.',
        '在 Kit 仓库中创建返回第一个参数的函数，检查生成的返回指令。',
        `import kova_sdk

pub fn main() Int {
    let ty = kova_sdk.KirType.I64
    var f = kova_sdk.KirFuncBuilder.new("id", [ty], ty)
    f.emit_ret(f.param(0))
    print(f.render())
    0
}`,
        'kova_sdk/',
      ],
      [
        'Check a module',
        '检查模块',
        'Check frame layout arithmetic under Taut’s default checked-overflow verifier. This command checks the coroutine kernels directly.',
        '使用 Taut 默认开启的溢出安全验证检查协程帧布局计算，直接校验协程模块的核心函数。',
        'taut check coro_kit/kernels.taut',
        'coro_kit/kernels.taut',
      ],
    ],
    checks: [
      [
        'Unit tests & DocTests',
        '单元测试与文档测试',
        '11/11 Pure-Taut test suites (live=0) and extracted README DocTests exercise all 10 libraries across 4 targets.',
        '11/11 纯 Taut 单元测试（live=0）与 README 文档测试在 4 目标下覆盖全部 10 个基础库。',
        'tests/unit_test.taut',
      ],
      [
        '38/38 source pins',
        '38/38 密码学源码钉',
        'verify/pins.txt hashes canonical token streams of critical kernels (--self-test PASS); any 1-token change forces proof re-audit.',
        'verify/pins.txt 对核心函数词法流做 SHA-256 绑定（--self-test 通过），改动哪怕一个词法单元都会触发强制复核。',
        'verify/pins.txt',
      ],
      [
        '105 Lean 4 proofs (0 sorry)',
        '105 条 Lean 4 零 sorry 定理',
        '64 directly exported theorems from coro_kit, fmt_lint and kova_kbc kernels plus 41 universal theorems in TautKitMetatheory.lean, verified with standard axioms only.',
        '64 条从 coro_kit、fmt_lint 与 kova_kbc 核心函数直接导出的定理加 41 条通用元理论定理，零 sorry 且仅依赖标准公理。',
        'proofs/lean4/',
      ],
    ],
    cases: [
      [
        'Build a CLI',
        '开发命令行工具',
        'Describe commands and arguments in one place.',
        '集中声明命令与参数。',
        'cli_kit/',
      ],
      [
        'Write a formatter',
        '编写格式化器',
        'Choose line breaks with grouped documents.',
        '将文档分组后选择合适的换行位置。',
        'fmt_lint/',
      ],
      [
        'Connect an editor',
        '接入编辑器',
        'Keep incremental edits in a virtual file store.',
        '用虚拟文件系统保存增量编辑。',
        'lsp_kit/',
      ],
    ],
    docs: [
      ['All 10 Packages', '十个基础库', '/kit/packages/'],
      ['lint_style (S001–S041)', '风格检查', '/kit/packages/#lint-style', 'Style Lint'],
      ['Pins & Lean 4 CLI', '验证工具', '/kit/packages/#verify-tools'],
      ['setup-taut-kova', 'CI Action', '/kit/packages/#github-action'],
    ],
  },
}
