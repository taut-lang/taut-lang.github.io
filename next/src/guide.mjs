import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8').trimEnd()
export const receipt = JSON.parse(read('data/verification/batch.json'))
export const files = Object.fromEntries(
  [
    'page',
    'div',
    'adc',
    'locks',
    'stock',
    'parcel',
    'gate',
    'ghost',
    'wal',
    'seats',
    'batch',
    'refund',
    'lease',
    'race',
  ].map((id) => [id, read('samples/' + id + '.taut')])
)

// Every paired example differs by one concrete bug so readers can flip between Fixed and Buggy live.
files.page_bad = files.page.replace('i < page.len()', 'i <= page.len()')
files.div_bad = files.div.replace(
  '    if count > 0 {\n        total / count\n    } else {\n        0\n    }',
  '    total / count'
)
files.adc_bad = files.adc.replace('0x3ff', '0x7ff')
files.parcel_ok = files.parcel.replace(
  '    let first = p.sign()\n    let second = p.sign()\n    first + second',
  '    p.sign()'
)
files.gate_bad = files.gate.replace(
  '    if check_auth(uid) {\n        run_admin(uid)\n    } else {\n        0\n    }',
  '    run_admin(uid)'
)
files.ghost_bad = files.ghost.replace(
  '    ghost {\n        let _tag = audit_secret()\n    }\n    amount',
  '    audit_secret()'
)
files.locks_ok = files.locks.replace('(Lock.Page, Lock.Task)', '(Lock.Task, Lock.Page)')
files.atomic = files.race.replace(/if self\.([ab]) \{/g, 'if self.$1 && self.sold == 0 {')
files.stale = files.lease.replace('if self.token == self.epoch', 'if true')
files.shortage = files.stock.replace(/,\s+held = s.held \+ n/, '')
files.missed = files.seats.replace('left - n', 'left')
files.early = files.wal.replace('if requested <= synced', 'if requested <= written')

const playground = {
  page: ['L0 · Page lookup (bounds removed)', 'L0 · 存储页寻址（消除检查）'],
  page_bad: ['L0 · Off-by-one bound (E0410)', 'L0 · 差一越界（E0410）'],
  div: ['L0 · Guarded division (proved)', 'L0 · 防除零保护（已证）'],
  div_bad: ['L0 · Unguarded division (E0413)', 'L0 · 除零风险（E0413）'],
  parcel_ok: ['L1 · Single signature (ok)', 'L1 · 单次签收（通过）'],
  parcel: ['L1 · Double delivery (E0821)', 'L1 · 重复签收（E0821）'],
  gate: ['L1 · Security gate (ok)', 'L1 · 权限门禁（通过）'],
  gate_bad: ['L1 · Bypassed gate (E0763)', 'L1 · 绕过权限门禁（E0763）'],
  ghost: ['L1 · Ghost 0-byte audit (ok)', 'L1 · 零字节 Ghost 审计（通过）'],
  ghost_bad: ['L1 · Ghost runtime leak (E0703)', 'L1 · Ghost 泄漏到运行时（E0703）'],
}
export const guidePresets = Object.fromEntries(
  Object.entries(playground).map(([id, name]) => [id, { name, code: files[id] }])
)

export const guideTitle = [
  'Formal verification that pays for itself',
  '真正带来回报的形式化验证',
]
export const guideDesc = [
  'Why Taut proofs make binaries faster, catch production races before merge, and require zero extra lines for everyday code.',
  '看懂 Taut 形式化验证的三大直接收益：证明直接换性能、发版前拦截并发与内存缺陷、平时只需写普通代码。',
]

export const guideSections = [
  ['returns', 'Why formalize?', '三大直接收益'],
  ['ladder', '4-step ladder', '4 级按需阶梯'],
  ['incidents', 'Real bugs stopped', '真实缺陷实录'],
  ['lab', 'Interactive lab', '实时动手试错'],
  ['boundaries', 'Scope & audit', '诚实的边界'],
]

export const returnsPillars = [
  {
    kicker: ['01 · Security by construction', '01 · 不靠人工盯防也能拿高安全'],
    stat: ['0C / 0H / 0M', '0 严重 / 0 高危 / 0 中危'],
    caption: [
      'Keel independent Red-Team · 0 escaped overflow/OOB across ~295k verified LOC',
      'Keel 独立红队审计 · ~29.5 万行已验证纯 Taut 代码零越界/零溢出漏网',
    ],
    body: [
      'You do not need a formal-methods PhD. Default bounds & overflow safety plus compiler-enforced nominal type IDs (type Port = Int where ...), @linear single-use tokens, and @verify.gate checks close whole vulnerability classes automatically across teams of any experience level.',
      '不需要成为形式化专家。默认越界/溢出安全加上编译器强制执行的名义 type（type Port = Int where ...）、@linear 与 @verify.gate 护栏，自动封死整类安全漏洞——不再依赖工程师肉眼 code review。',
    ],
  },
  {
    kicker: ['02 · Proofs make binaries faster', '02 · 证明直接换性能与体积'],
    stat: ['1.33× faster · 0 B cost', '提速 1.33× · 0 字节开销'],
    caption: [
      '5,444 bounds + 13,380 overflow checks deleted in Kova · -46.5% overflow traps in Carve',
      'Kova 删去 5,444 次越界 + 13,380 次溢出检查 · Carve 减少 46.5% 溢出陷阱',
    ],
    body: [
      'Why does proving safety speed up code? Whenever the compiler proves an index is in bounds or a + b cannot overflow, it deletes the runtime branch and feeds tighter ranges to LLVM and Kova. Meanwhile, ghost fields and nominal type wrappers erase to 0 bytes.',
      '为什么证明反而更快？一旦编译器证出下标合法或加法不溢出，就直接删掉运行时判断与陷阱，并把更紧的值域交给 LLVM/Kova 做激进优化；同时 ghost 与名义 type 在运行时完全擦除，占 0 字节。',
    ],
  },
  {
    kicker: ['03 · Kill Heisenbugs before merge', '03 · 把“上线才炸”的 Bug 拦在合并前'],
    stat: ['Caught in CI', '合并前即拦截'],
    caption: [
      'DEF-127 MT UAF · DEF-134 RC UAF · DEF-139/143 Stack UAF · DEF-145 UInt64 UB',
      'DEF-127 多线程 UAF · DEF-134 引用计数 UAF · DEF-139/143 栈 UAF · DEF-145 UInt64 UB',
    ],
    body: [
      'Rare thread interleavings, stack-frame tailcall escapes, and UInt64 >= 2⁶³ corner cases survive unit tests for months. Exhaustive model checking and bit-exact 64-bit QF_BV checks print the shortest failing path on your laptop before release.',
      '极难复现的线程交错、尾调用栈逃逸和 UInt64 >= 2⁶³ 边界往往能躲过单元测试数月。穷举模型检查与 64 位精确位向量验证在本地直接打印最短反例路径，把事故挡在发版前。',
    ],
  },
]

export const ladderSteps = [
  {
    level: 'L0',
    effort: ['0 extra lines', '0 行额外注解'],
    title: ['Automatic safety (everyday code)', '自动证明（写普通代码即可）'],
    write: [
      'Ordinary if/while guards and bitmasks (if i >= 0 && i < page.len(), if count > 0, raw & 0x3ff).',
      '普通 if/while 条件与位掩码（如 if i >= 0 && i < page.len()、if count > 0、raw & 0x3ff）。',
    ],
    prove: [
      'Built-in abstract interpretation and Farkas/BV proof kernel prove array bounds, non-zero divisors and overflow safety in milliseconds without spawning Z3.',
      '内置抽象解释器与 Farkas/BV 证明内核在毫秒内自动证出数组不越界、除数非零与算术不溢出，无需启动外部求解器。',
    ],
    payoff: [
      'Deletes runtime bounds, division & overflow checks directly in native code.',
      '直接删掉机器码里的运行时越界、除零与溢出检查，零语法负担换更快二进制。',
    ],
    jump: '#case-page',
    jumpLabel: ['Try L0 bounds', '试跑 L0 消除检查'],
  },
  {
    level: 'L1',
    effort: ['A few type lines', '几行类型声明'],
    title: ['Everyday contracts & nominal guardrails', '日常契约与强名义护栏'],
    write: [
      'Nominal type IDs (type Port = Int where ...), transparent alias refinements, requires/ensures, @linear resources, @lock.lattice and @verify.gate.',
      '名义 type（type Port = Int where ...）、透明 alias 值域、requires/ensures、@linear 单次资源、@lock.lattice 锁序与 @verify.gate 门禁。',
    ],
    prove: [
      'Stops mixing FDs/offsets/units, double-consume/double-free (E0821), reversed lock order (E0953), ghost leaks (E0703), and bypassed auth/spawn gates (E0763).',
      '编译期堵死句柄/单位混用、重复消费或重复释放（E0821）、锁序颠倒死锁（E0953）、ghost 泄漏（E0703）以及绕过安全门禁（E0763）。',
    ],
    payoff: [
      '0-byte runtime erasure + tighter value ranges handed to LLVM/Kova (up to 1.33× faster).',
      '运行时 0 字节开销，并把已证范围交给 LLVM/Kova 加速（带契约热函数最高 1.33×）。',
    ],
    jump: '#case-parcel',
    jumpLabel: ['Try L1 linear', '试跑 L1 防重复消费'],
  },
  {
    level: 'L2',
    effort: ['Same step() fn', '复用真实 step()'],
    title: ['Exhaustive concurrency model checking', '并发协议穷举模型检查'],
    write: [
      'Attach @verify.model_check to the exact StateMachine.step function your program executes.',
      '直接给程序实际执行的 StateMachine.step 加上 @verify.model_check。',
    ],
    prove: [
      'BFS and Source-DPOR explore every reachable interleaving across threads, channels, failover epochs and GC/QSBR teardown.',
      'BFS 与 Source-DPOR 穷举所有可达线程交错，覆盖锁、通道、换主任期与 GC/QSBR 回收状态机。',
    ],
    payoff: [
      'Prints the shortest concrete counterexample trace (e.g. ReadA → ReadB → SellA → SellB) before code ever reaches staging.',
      '一旦有竞态或死锁，立刻打印最短复现事件序列（如 ReadA → ReadB → SellA → SellB）。',
    ],
    jump: '#ticket',
    jumpLabel: ['Inspect L2 race', '查看 L2 并发超卖'],
  },
  {
    level: 'L3',
    effort: ['Critical kernels only', '仅用于核心基础设施'],
    title: ['Cryptographic receipts & independent Lean 4 replay', '密码学收据与 Lean 4 独立复核'],
    write: [
      '@verify.pin on critical kernels + taut check --export-lean4 --receipt-out (plus MIR → LLVM/KIR QF_BV translation validation).',
      '给核心函数加 @verify.pin，用 --export-lean4 与 --receipt-out 导出，并开启 MIR → LLVM/KIR 的 64 位 QF_BV 翻译验证。',
    ],
    prove: [
      'Generates standalone zero-Mathlib Lean 4 theorems (0 sorry), SHA-256 spec/assumption receipts and bit-exact lowering equivalence.',
      '生成零 Mathlib 独立 Lean 4 定理（0 sorry）、SHA-256 规格/假设收据，以及比特精确的降级等价证明。',
    ],
    payoff: [
      'Zero-trust auditability: a third party can re-verify your binary’s core invariants in Lean 4 without trusting Taut or Z3.',
      '零信任可审计：第三方无需信任 Taut 或 Z3，仅用独立 Lean 4 内核即可机器复核核心安全性质。',
    ],
    jump: '#case-batch',
    jumpLabel: ['Inspect L3 receipt', '查看 L3 收据与 Lean 4'],
  },
]

export const incidents = [
  {
    id: 'DEF-127',
    repo: 'Pivot · Free-threaded Python 3.14t',
    title: [
      '64 / 256 thread-slot scan truncation UAF',
      '多线程 64 / 256 槽位截断引发的释放后使用（UAF）',
    ],
    before: [
      'QSBR deferred reclamation scanned only 64 of 256 thread-epoch slots while worker threads hashed across 0..255 — silently ignoring 75% of threads and freeing live shared Python objects.',
      'QSBR 延迟回收只扫描了 256 个线程纪元槽位中的前 64 个，而工作线程哈希分布在 0..255，导致 75% 线程被静默忽略，活对象被提前释放。',
    ],
    caught: [
      'Locked down with a single QSBR_SLOTS = 256 constant + quantified ensures forall k in 0..QSBR_SLOTS, @linear QsbrLockGuard, @verify.gate on os_thread_spawn, 12/12 model checks, and 233 Lean 4 proofs (0 sorry).',
      '用单一常量 QSBR_SLOTS = 256 + 全称量化 ensures forall k in 0..QSBR_SLOTS、@linear 锁守卫、@verify.gate 线程创建门禁、12/12 模型检查与 233 条 Lean 4 零 sorry 定理四重锁死。',
    ],
    outcome: [
      '0 E0412 across all 37 runtime files and 3× 80-thread MallocScribble stress PASS — slot truncation and lock-reentrancy UAF cannot silently regress.',
      '全部 37 个运行时文件 0 E0412，通过 3 轮 80 线程 MallocScribble 压测——槽位截断与锁重入 UAF 永不回退。',
    ],
  },
  {
    id: 'DEF-139 · DEF-143',
    repo: 'Taut → Kova · Native Backend',
    title: [
      'Tailcall stack-frame use-after-return',
      '尾调用提前弹出栈帧导致的栈内存 UAF',
    ],
    before: [
      'Emitting a tailcall in a function that passed a local stack address (AddrOfLocal or inout slot) popped the caller stack frame before jumping, silently overwriting Bytes buffers with stale stack pointers.',
      '函数将局部栈地址（AddrOfLocal 或 inout 槽位）传给被调函数却生成了尾调用，跳出前先弹出栈帧，导致 Bytes 缓冲区被陈旧栈指针静默踩坏。',
    ],
    caught: [
      'Added an always-on fail-closed static KIR taint validator (validate_module_no_stack_slot_tailcall). When a second subtle inout variant (DEF-143) appeared in Pivot, CI caught it on Day 1 before merge.',
      '在后端加入常驻失败关闭的 KIR 静态污点校验器。当 Pivot 中出现第二个更隐蔽的 inout 变体（DEF-143）时，CI 在合入第一天即当场拦下。',
    ],
    outcome: [
      '100% of emitted KIR modules are statically checked at compile time (65/65 taut-kova tests, live = 0) with zero silent stack corruption possible.',
      '100% 输出的 KIR 模块均经编译期强制校验（65/65 taut-kova 测试通过，live = 0），彻底杜绝此类静默栈踩踏。',
    ],
  },
  {
    id: 'DEF-145',
    repo: 'Taut · Proof-Driven LLVM Optimizer',
    title: [
      'UInt64 >= 2⁶³ signed @llvm.assume UB',
      '证明驱动优化误发有符号 @llvm.assume 导致 UInt64 UB',
    ],
    before: [
      'Phase C turns verified requires into LLVM !range / @llvm.assume hints (1.33× speedup), but an unbounded UInt64 precondition emitted signed icmp sge i64 — triggering silent LLVM UB whenever UInt64 >= 2⁶³.',
      'Phase C 把已证前置条件转成 LLVM !range / @llvm.assume 提速 1.33×，但对无上界 UInt64 误发了有符号 icmp sge i64，导致 UInt64 >= 2⁶³ 触发静默 UB。',
    ],
    caught: [
      'Post-O2 64-bit QF_BV Translation Validation was upgraded to verify every emitted @llvm.assume(i1 %c) against source preconditions via Z3 — catching the UB before merge.',
      'Post-O2 64 位 QF_BV 翻译验证升级为用 Z3 逐条证明每条生成的 @llvm.assume(i1 %c) 恒真，在合入主干前即精准拦住。',
    ],
    outcome: [
      '6/6 fault-injection controls fail closed automatically, and live UInt64 = 2⁶³ + 5 matches bit-for-bit across -O0 / -O2 / -O3.',
      '6/6 故障注入反例全部自动拦截，实测 UInt64 = 2⁶³ + 5 在 -O0 / -O2 / -O3 下结果完全一致。',
    ],
  },
  {
    id: 'Keel v0.4',
    repo: 'Keel · Tiered Capability OS (MCU32 → Microkernel)',
    title: [
      'Independent Red-Team security audit: 0C / 0H / 0M',
      '裸机能力微内核独立红队审计：0 严重 / 0 高危 / 0 中危',
    ],
    before: [
      'Red-Team audits tested real bare-metal exploit vectors: U-mode fault exit fallthrough, ipc_reply endpoint spoofing, unwired spec lemmas that drifted from live code, and capability/MMU escapes.',
      '独立红队实测裸机攻击面：用户态异常逃逸、IPC 端点伪造、脱离真实调用链的“空转规范函数”以及页表/能力越权。',
    ],
    caught: [
      'Compiler-enforced E0762 wired @verify.pin reachability (96/96, 0 dead pins), E0763 @verify.gate polarity, 582/582 Lean 4 proofs (0 sorry), 30/30 model checks, and @mem.no_heap (0 undef ELF symbols).',
      '编译器强制 E0762 已接入源码钉可达性（96/96，0 死钉）、E0763 门禁极性检查、582/582 Lean 4 零 sorry 定理、30/30 模型检查与 @mem.no_heap 零堆零未定义符号门禁。',
    ],
    outcome: [
      'Final independent Red-Team verdict: 0 Critical, 0 High, 0 Medium; all 10/10 QEMU images (keel-mcu32, keel-bare, keel-micro) pass live boot and 8/8 hostile exploit probes.',
      '独立红队最终结论 0 严重 / 0 高危 / 0 中危；全部 10/10 组 QEMU 镜像（keel-mcu32 / keel-bare / keel-micro）通过启动与 8/8 实时越权探针。',
    ],
  },
]

// Interactive Lab scenarios ordered along the 4-step ladder (L0 -> L1 -> L2 -> L3).
// Browser-live cases run inside the freshly built Pure-Taut Wasm32 Playground (0 imports, live=0).
// CLI-verified cases require Z3 SMT, exhaustive model checking, or Lean 4 export.
export const labCases = [
  {
    id: 'page',
    level: 'L0',
    tab: ['L0 · Bounds', 'L0 · 越界消除'],
    title: [
      'Zero annotations: prove bounds & delete the runtime check',
      '0 行注解：自动证明不越界，并直接删掉运行时检查',
    ],
    breaks: [
      'Change < to <= (an off-by-one bug) and page[page.len()] reads past the slice.',
      '把 < 错写成 <=（经典差一错误），page[page.len()] 就会越界。',
    ],
    catches: [
      'With i < page.len(), the Pure-Taut Farkas kernel proves 0 <= i < len(page) and deletes the guard. With <=, it rejects the off-by-one index with E0410.',
      '写对 i < page.len() 时，纯 Taut Farkas 内核自动证出 0 <= i < len(page) 并删掉检查；写成 <= 时直接以 E0410 拦截差一越界。',
    ],
    payoff: [
      '1 bounds check deleted & Farkas-certified — zero extra syntax.',
      '直接从机器码删去 1 次越界检查并经 Farkas 复核，无需任何额外注解。',
    ],
    browser: true,
    fixed: {
      id: 'page',
      label: ['Fixed (i < len)', '通过版（i < len）'],
      status: ['Passed · 1 bounds check deleted (Farkas certified)', '通过 · 已删去 1 次越界检查（Farkas 复核）'],
      ok: true,
    },
    buggy: {
      id: 'page_bad',
      label: ['Off-by-one (i <= len)', '差一版（i <= len）'],
      status: ['E0410 · potential out-of-bounds index caught', 'E0410 · 捕获差一越界索引风险'],
      ok: false,
    },
  },
  {
    id: 'div',
    level: 'L0',
    tab: ['L0 · Non-zero div', 'L0 · 防除零'],
    title: [
      'Prove denominators non-zero automatically from plain if guards',
      '用普通 if 条件自动证出除数非零',
    ],
    breaks: [
      'Removing the count > 0 guard crashes in production whenever an empty batch arrives.',
      '漏掉 count > 0 判断后，一旦遇到空批次就会在生产环境触发除零崩溃。',
    ],
    catches: [
      'Inside if count > 0, L0 proves denominator != 0 and deletes the trap; removing the guard fails immediately with E0413 (E0430 in CLI).',
      '在 if count > 0 分支内，L0 自动证出除数非零并删去陷阱；去掉判断后立即报 E0413（CLI 为 E0430）。',
    ],
    payoff: [
      'Zero runtime divide-by-zero panic paths with zero proof annotations.',
      '零注解消除除零崩溃路径与多余运行时陷阱。',
    ],
    browser: true,
    fixed: {
      id: 'div',
      label: ['Fixed (if count > 0)', '通过版（if count > 0）'],
      status: ['Passed · 1 non-zero divisor proved & check elided', '通过 · 证出 1 处除数非零并消除检查'],
      ok: true,
    },
    buggy: {
      id: 'div_bad',
      label: ['Buggy (unguarded /)', '报错版（直接相除）'],
      status: ['E0413 · potential division by zero rejected', 'E0413 · 拦截潜在除零错误'],
      ok: false,
    },
  },
  {
    id: 'parcel',
    level: 'L1',
    tab: ['L1 · Linear', 'L1 · 防重复消费'],
    title: [
      'Stop double-delivery, double-free & double-spend with @linear',
      '用 @linear 彻底杜绝重复签收、重复释放与双花',
    ],
    breaks: [
      'Calling p.sign() twice (or freeing a lock/handle twice) compiles cleanly in ordinary languages and fails only in production.',
      '把同一个凭据签收两次（或释放同一句柄两次）在普通语言里能顺利编译，上线后才出事故。',
    ],
    catches: [
      '@linear forces every value to be consumed exactly once across all branches; the second p.sign() fails with E0821.',
      '@linear 要求值在所有分支上恰好被消费一次，第二次 p.sign() 直接报 E0821。',
    ],
    payoff: [
      'Zero runtime reference flags or mutexes needed — ownership transitions are erased at compile time.',
      '无需运行时状态标志位或额外加锁——所有权转移完全在编译期静态检查并擦除。',
    ],
    browser: true,
    startBuggy: true,
    fixed: {
      id: 'parcel_ok',
      label: ['Fixed (sign once)', '通过版（签收一次）'],
      status: ['Passed · linear Parcel consumed exactly once', '通过 · @linear 凭据恰好被消费一次'],
      ok: true,
    },
    buggy: {
      id: 'parcel',
      label: ['Buggy (sign twice)', '报错版（重复签收）'],
      status: ['E0821 · linear value p already consumed', 'E0821 · @linear 值 p 已被消耗'],
      ok: false,
    },
  },
  {
    id: 'gate',
    level: 'L1',
    tab: ['L1 · Security gate', 'L1 · 安全门禁'],
    title: [
      'Make bypassing an auth or capability gate a compile error',
      '让绕过鉴权或能力门禁在编译期直接报错',
    ],
    breaks: [
      'A new endpoint calls run_admin(uid) without checking check_auth(uid) first — a classic privilege-escalation CVE.',
      '新增接口直接调用 run_admin(uid) 而忘记先过 check_auth(uid)——典型的越权漏洞。',
    ],
    catches: [
      '@verify.requires_gate(check_auth) checks CFG must-dominance on positive outcomes; any bypassing path fails closed with E0763.',
      '@verify.requires_gate(check_auth) 通过控制流必经支配分析校验正向鉴权结果，任何绕过路径都报 E0763。',
    ],
    payoff: [
      'Enforces security boundaries across every refactor with 0 runtime gate-tracking overhead.',
      '每次重构都自动守住安全门禁，且零运行时追踪开销。',
    ],
    browser: true,
    startBuggy: true,
    fixed: {
      id: 'gate',
      label: ['Fixed (auth dominated)', '通过版（先鉴权）'],
      status: ['Passed · run_admin dominated by check_auth', '通过 · run_admin 受 check_auth 支配'],
      ok: true,
    },
    buggy: {
      id: 'gate_bad',
      label: ['Buggy (bypassed)', '报错版（绕过门禁）'],
      status: ['E0763 · call not dominated by @verify.gate check_auth', 'E0763 · 调用未经过 @verify.gate 门禁 check_auth'],
      ok: false,
    },
  },
  {
    id: 'ghost',
    level: 'L1',
    tab: ['L1 · Ghost 0-byte', 'L1 · Ghost 零字节'],
    title: [
      'Keep verification-only state strictly erased at runtime',
      '确保验证专用状态在运行时严格擦除为 0 字节',
    ],
    breaks: [
      'Returning or branching on ghost audit state in production code would break zero-cost erasure and alter runtime behavior.',
      '在生产代码里返回或分支依赖 ghost 审计值会破坏零开销擦除并改变运行时行为。',
    ],
    catches: [
      'Ghost non-interference allows audit_secret() inside ghost { ... } (erased to 0 bytes), and rejects returning it from charge() with E0703.',
      '非干扰检查允许在 ghost { ... } 块内使用 audit_secret()（编译期擦除为 0 字节），直接返回给生产调用方时报 E0703。',
    ],
    payoff: [
      'Rich proof telemetry and invariants with guaranteed 0 bytes and 0 symbols in release binaries.',
      '既可编写丰富的证明不变量，又保证发布二进制里 0 字节、0 符号残留。',
    ],
    browser: true,
    startBuggy: true,
    fixed: {
      id: 'ghost',
      label: ['Fixed (inside ghost)', '通过版（限于 ghost 块）'],
      status: ['Passed · ghost block erased to 0 bytes', '通过 · ghost 块已安全擦除为 0 字节'],
      ok: true,
    },
    buggy: {
      id: 'ghost_bad',
      label: ['Buggy (leaked to runtime)', '报错版（泄漏到运行时）'],
      status: ['E0703 · ghost value cannot escape into runtime code', 'E0703 · ghost 值不能逃逸到生产代码'],
      ok: false,
    },
  },
  {
    id: 'locks',
    level: 'L1',
    tab: ['L1 · Lock order', 'L1 · 防止死锁'],
    title: [
      'Catch AB-BA lock-order deadlocks without running a thread',
      '不用跑多线程，编译期直接揪出 AB-BA 死锁',
    ],
    breaks: [
      'One path locks Task → Page while reclaim locks Page → Task, deadlocking weeks later under production load.',
      '一条路径按 Task → Page 加锁，reclaim 写成 Page → Task，上线高并发几周后才偶发死锁。',
    ],
    catches: [
      '@lock.lattice declares the global order once; @lock.acquires(Lock.Page, Lock.Task) is rejected immediately with E0953.',
      '@lock.lattice 声明一次全局锁序，颠倒写法 @lock.acquires(Lock.Page, Lock.Task) 立刻报 E0953。',
    ],
    payoff: [
      'Zero runtime lock-graph tracker overhead; prevents kernel & runtime AB-BA deadlocks statically.',
      '零运行时死锁检测开销，静态杜绝内核与运行时里的 AB-BA 锁序死锁。',
    ],
    browser: false,
    startBuggy: true,
    fixed: {
      id: 'locks_ok',
      label: ['Fixed (Task → Page)', '通过版（Task → Page）'],
      status: ['Passed · lock acquisition obeys lattice order (CLI)', '通过 · 加锁顺序符合全局锁序（CLI 验证）'],
      ok: true,
    },
    buggy: {
      id: 'locks',
      label: ['Buggy (Page → Task)', '报错版（Page → Task）'],
      status: ['E0953 · reversed lock order Page → Task (CLI)', 'E0953 · 锁序颠倒 Page → Task（CLI 验证）'],
      ok: false,
    },
  },
  {
    id: 'lease',
    level: 'L2',
    tab: ['L2 · Failover', 'L2 · 分布式换主'],
    title: [
      'Block split-brain stale leader writes across failover',
      '分布式换主后拦截旧主迟到写入（防脑裂）',
    ],
    breaks: [
      'After a new leader advances epoch 1 → 2, an old leader’s delayed write with token 1 corrupts state if storage skips the epoch fence.',
      '新主把任期推进到 2 后，如果存储端漏掉任期校验，旧主迟到的 token 1 写入就会覆盖新数据。',
    ],
    catches: [
      'Removing self.token == self.epoch lets taut check emit the exact counterexample Takeover → LateWrite (E0950).',
      '去掉 self.token == self.epoch 后，taut check 直接报 E0950 并给出精确反例 Takeover → LateWrite。',
    ],
    payoff: [
      'Exhaustively verifies the exact production step() function across all reachable failover states.',
      '直接穷举验证生产代码里的同一个 step() 函数，无需另写一套 TLA+ 伪代码。',
    ],
    browser: false,
    excerpt: true,
    fixed: {
      id: 'lease',
      label: ['Fixed (check epoch)', '通过版（校验任期）'],
      status: ['ExhaustiveInModel · 2 reachable states checked (CLI)', '穷举通过 · 已检查全部 2 个可达状态（CLI）'],
      ok: true,
    },
    buggy: {
      id: 'stale',
      label: ['Buggy (skip fence)', '报错版（漏掉校验）'],
      status: ['E0950 · Counterexample: Takeover → LateWrite (CLI)', 'E0950 · 反例路径：Takeover → LateWrite（CLI）'],
      ok: false,
    },
  },
  {
    id: 'batch',
    level: 'L3',
    tab: ['L3 · Loop + Lean 4', 'L3 · 循环归纳与 Lean 4'],
    title: [
      'Prove a whole loop & replay the proof independently in Lean 4',
      '证明整段循环，并用独立 Lean 4 内核机器复核',
    ],
    breaks: [
      'Testing n = 0, 1, 5 leaves subtle off-by-one or non-termination risks on edge loop bounds.',
      '只测几个样本值无法覆盖所有迭代次数，边界错一位或终止条件有误就可能死循环。',
    ],
    catches: [
      'Induction proves initialization, step preservation (left + i == 100), termination (n - i decreases), and exit result == 100 - n for every 0 ≤ n ≤ 100.',
      '归纳法一次性证明初始化、每步保持 left + i == 100、必然终止（n - i 递减）及退出结果等于 100 - n。',
    ],
    payoff: [
      `L0 × ${receipt.proof_summary.l0_fast} · Z3 × ${receipt.proof_summary.l1_smt} (0 trust boundaries) · Exports 3 zero-sorry Lean 4 theorems + SHA-256 receipt (audit below).`,
      `L0 × ${receipt.proof_summary.l0_fast} · Z3 × ${receipt.proof_summary.l1_smt}（零额外信任边界）· 导出 3 条零 sorry Lean 4 定理与 SHA-256 收据（见下方复核）。`,
    ],
    browser: false,
    cliArgs: '--mir-verify',
    fixed: {
      id: 'batch',
      label: ['Verified loop (CLI + Lean 4)', '已证循环（CLI + Lean 4）'],
      status: [
        `L0 × ${receipt.proof_summary.l0_fast} · Z3 × ${receipt.proof_summary.l1_smt} · Lean 4 3/3 (0 sorry)`,
        `L0 × ${receipt.proof_summary.l0_fast} · Z3 × ${receipt.proof_summary.l1_smt} · Lean 4 3/3（0 sorry）`,
      ],
      ok: true,
    },
  },
]

export const stockExample = {
  id: 'stock',
  fault: 'shortage',
  title: ['Record invariant (Z3 CLI): keep inventory balanced', '记录不变量（Z3 CLI）：预留不改变库存总量'],
  body: [
    'Stock declares free + held == total once on the record. Drop held = s.held + n in shortage.taut and Z3 immediately reports E0414.',
    '在 Stock 记录上声明一次 free + held == total；若像 shortage.taut 那样漏更新 held，Z3 立刻报 E0414。',
  ],
}
