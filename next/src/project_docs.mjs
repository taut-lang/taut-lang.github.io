import {
  command,
  contents,
  escapeText,
  external,
  github,
  icon,
  manuals,
  renderDocument,
  snippet,
  t,
} from './pages.mjs'
import { projects } from './projects.mjs'

function statsStrip(items) {
  return `<div class="doc-stats">${items
    .map(
      ([val, en, zh]) =>
        `<div class="doc-stat"><strong>${val}</strong><span>${t(en, zh)}</span></div>`
    )
    .join('')}</div>`
}

function table(cols, rows, caption) {
  const head = cols
    .map(([en, zh, num]) => `<th scope="col"${num ? ' class="num"' : ''}>${t(en, zh)}</th>`)
    .join('')
  const body = rows
    .map(
      (r) =>
        `<tr>${r
          .map((cell, i) => {
            const num = cols[i]?.[2]
            const content = Array.isArray(cell) ? t(cell[0], cell[1]) : cell
            return i === 0
              ? `<th scope="row">${content}</th>`
              : `<td${num ? ' class="num"' : ''}>${content}</td>`
          })
          .join('')}</tr>`
    )
    .join('')
  return `<div class="scroll-table" tabindex="0" role="region" aria-label="${escapeText(caption[0])}"><table class="doc-table"><caption>${t(...caption)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
}

function diagram(titleEn, titleZh, art) {
  return `<figure class="doc-figure"><figcaption>${t(titleEn, titleZh)}</figcaption><pre class="doc-diagram"><code>${escapeText(art)}</code></pre></figure>`
}

function callout(tone, titleEn, titleZh, bodyEn, bodyZh) {
  return `<div class="doc-callout doc-callout-${tone}"><strong>${t(titleEn, titleZh)}</strong><p>${t(bodyEn, bodyZh)}</p></div>`
}

function renderProjectDoc({ id, slug, title, desc, eyebrow, h1, lead, toc, sectionsHtml }) {
  const p = projects[id]
  const currentPath = `/${id}/${slug}/`
  const docBar = manuals(id, p.name, currentPath)
  const body = `${docBar}<div class="wrap reader">${contents(id, toc)}<article class="doc-native">
    <a href="/${id}/" class="back">← ${p.name}</a>
    <section class="chapter" id="${toc[0][0]}">
      <p class="eyebrow">${t(...eyebrow)}</p>
      <h1>${t(...h1)}</h1>
      <p class="lead">${t(...lead)}</p>
      ${sectionsHtml[0]}
    </section>
    ${toc
      .slice(1)
      .map(
        ([hash, en, zh], idx) => `<section class="chapter" id="${hash}">
      <h2><a href="#${hash}">${t(en, zh)}</a></h2>
      ${sectionsHtml[idx + 1]}
    </section>`
      )
      .join('\n')}
  </article></div>`

  return renderDocument({
    projectKey: id,
    currentPath,
    title,
    desc,
    body,
  })
}

// ============================================================================
// 1. /keel/architecture/
// ============================================================================
function keelArchitecture() {
  const repo = github('keel')
  const toc = [
    ['overview', 'Overview & 3-Tier OS', '三档位分层能力 OS'],
    ['tiers', 'Footprints & Memory Budgets', '三档体积与内存预算'],
    ['arch-split', '70/30 Formal arch/ Layer', '70/30 形式化 arch/ 分层'],
    ['shared-ring', 'Phase 3D.1 SharedRing R1–R3', 'Phase 3D.1 SharedRing R1–R3'],
    ['verification', '3-Tier Verification (D-53)', '三层形式化验证矩阵'],
    ['ksh-qemu', 'ksh Shell & QEMU Reference', 'ksh 命令行与 QEMU 启动'],
  ]

  const s0 = `
    ${statsStrip([
      ['3.88 KB', 'keel-mcu32 Cortex-M4 Flash (2,560 B SRAM)', 'keel-mcu32 Cortex-M4 Flash（2,560 B SRAM）'],
      ['10 / 10', 'Live QEMU ELF32/ELF64 images passing', '组真实 QEMU ELF32/ELF64 镜像全部通过'],
      ['595 / 595', 'Audited Lean 4 theorems (0 sorry)', '条审计通过的 Lean 4 零 sorry 定理'],
      ['0C / 0H / 0M', 'Independent Red-Team & 97/97 wired pins', '独立红队审计与 97/97 严格接入源码钉'],
    ])}
    <p>${t(
      'Keel v0.4.0 is a zero-kernel-heap (<code>@mem.no_heap</code>) tiered capability operating system written in 100% Pure Taut — with <strong>0 Python, 0 Shell, and 0 C tooling files</strong>. A single shared Tier-0 kernel core (<code>core/</code>) scales cleanly from 32-bit microcontrollers (<code>keel-mcu32</code>) and 64-bit flat physical images (<code>keel-bare</code>) to a hardware-MMU microkernel (<code>keel-micro</code>) running an interactive <code>U-mode</code> / <code>EL0</code> shell (<code>user/ksh.taut</code>).',
      'Keel v0.4.0 是 100% 纯 Taut 编写的零内核堆分配（<code>@mem.no_heap</code>）分层能力操作系统，全仓库 <strong>0 Python、0 Shell、0 C 构建脚本</strong>。同一套共享 Tier-0 内核核心（<code>core/</code>）可从 32 位微控制器（<code>keel-mcu32</code>）与 64 位无 MMU 裸机镜像（<code>keel-bare</code>）平滑扩展至完整硬件 MMU 微内核（<code>keel-micro</code>）与用户态 <code>U-mode</code> / <code>EL0</code> 交互 shell（<code>user/ksh.taut</code>）。'
    )}</p>
    ${diagram(
      'Keel v0.4.0 layered microkernel & 70/30 formal arch/ stack',
      'Keel v0.4.0 分层微内核与 70/30 形式化 arch/ 架构图',
      `Unprivileged Userspace (U-mode / EL0) — user/ksh.taut (@mem.no_heap, 0 allocs)
  .user.text (U+R+X, PXN=1) · .user.bss (U+R+W, XN) · commands: ps, mem, caps, ls, cat, ipc, sched, ring, audit
                         │ Hardware ecall (RV64) / svc #0 (AArch64)
Keel Microkernel (S-mode / EL1) — core/ + kernel/ · 0 heap · 0 undefined ELF symbols
  ├── core/types.taut      Target-width USize/ISize nominal types (PhysAddr, VirtAddr, RingBase, RingTicket)
  ├── core/romfs.taut      Real @embed("assets/mcu32_romfs.bin") 72 B XIP .rodata (0 B SRAM)
  ├── core/cap,sched_ctx   64-slot CSpace monotonic attenuation + MCS SchedContext time budgets
  ├── core/ring.taut       Phase 3D.1 SharedRing R1-R3 (RingBase + @linear MPSC + SQ/CQ sufficiency)
  └── kernel/{frame,ipc,trap,boot}  256-frame bitmap · 4-reg zero-copy IPC · 20 cap-gated syscalls
                         │ 70% Verified Pure-Taut arch/ (2,409 LOC)
  ├── arch/layout.taut     comptime T.type.size / offset_of ABI assertions
  ├── arch/riscv64,aarch64 Sv39 & Stage-1 W^X/PXN/UXN PTE builders, CSR/sysreg & trap decoders
  └── arch/mcu32.taut      ARM Cortex-M4 MPU RBAR/RASR + RV32 PMP bitfield encoders
                         │ 30% Minimal .S Hardware Stubs (1,014 LOC across 4 ISAs)
  └── arch/{riscv64,aarch64}/hal.S (Zero-Clang kova as) + rv32/cm4 MCU stubs`
    )}`

  const s1 = `
    <p>${t(
      'Every freestanding ELF32/ELF64 image is gated by Pure-Taut <code>tools/build_kernel</code>: 0 undefined symbols, 0 <code>R_RISCV_HI20</code> on RV64, and strict Flash (<code><= 6,144 B</code>), SRAM (<code><= 4,096 B</code>), and <code>0 B</code> RamFS budgets on <code>keel-mcu32</code> (using real <code>@embed("assets/mcu32_romfs.bin")</code> 72-byte XIP ROMFS in <code>.rodata</code>).',
      '全部独立 ELF32/ELF64 镜像均由纯 Taut <code>tools/build_kernel</code> 严格门禁：0 未定义符号、RV64 零 <code>R_RISCV_HI20</code> 重定位；<code>keel-mcu32</code> 强制守住 Flash <code><= 6,144 B</code>、SRAM <code><= 4,096 B</code> 与 <code>0 B</code> RamFS 预算，通过真实 <code>@embed("assets/mcu32_romfs.bin")</code> 实现 72 字节 <code>.rodata</code> XIP 只读文件系统。'
    )}</p>
    ${table(
      [
        ['Profile & Target', '档位与目标'],
        ['Backend', '编译后端'],
        ['.text', '.text', true],
        ['.rodata', '.rodata', true],
        ['Static .bss', '静态 .bss', true],
        ['Live QEMU Gate', '真实 QEMU 验证'],
      ],
      [
        ['ARM Cortex-M4 (keel-mcu32)', 'LLVM -Oz', '3,550 B', '424 B', '2,560 B', ['PASS 4/4 (mps2-an386 · 3.88 KB Flash)', '通过 4/4（mps2-an386 · 3.88 KB Flash）']],
        ['RISC-V 32 (keel-mcu32)', 'LLVM -Oz', '3,924 B', '424 B', '2,560 B', ['PASS 4/4 (virt · 4.25 KB Flash)', '通过 4/4（virt · 4.25 KB Flash）']],
        ['RISC-V 64 (keel-bare)', 'Kova (0 LLVM)', '29,782 B', '928 B', '24,576 B', ['PASS 5/5 (mmu=off · 0 undef)', '通过 5/5（无 MMU · 0 未定义）']],
        ['AArch64 (keel-bare)', 'Kova (0 LLVM)', '25,284 B', '928 B', '24,576 B', ['PASS 5/5 (mmu=off · 0 undef)', '通过 5/5（无 MMU · 0 未定义）']],
        ['RISC-V 64 (keel-micro)', 'Kova (0 LLVM)', '84,854 B', '2,806 B', '126,976 B (+24 KB U)', ['PASS 11/11 + 15 ksh cmds + 8/8 audit', '通过 11/11 + 15 条命令 + 8/8 攻击拦截']],
        ['AArch64 (keel-micro)', 'Kova (0 LLVM)', '65,540 B', '2,806 B', '126,976 B (+24 KB U)', ['PASS 11/11 + AAPCS64 d8-d15 + 8/8 audit', '通过 11/11 + AAPCS64 ABI + 8/8 拦截']],
      ],
      ['Keel v0.4.0 measured ELF32/ELF64 footprints across all 3 tiers', 'Keel v0.4.0 三档位实测 ELF32/ELF64 字节占用']
    )}`

  const s2 = `
    <p>${t(
      'Traditional kernels bury hundreds of bitfield shifts, PTE flags, and trap frame offsets inside unverified assembly or C macros. Keel enforces a <strong>70/30 formal <code>arch/</code> split</strong> audited in CI by <code>tools/lint_hygiene</code> (must keep <code>>= 65%</code> Pure Taut):',
      '传统内核把大量页表位域、控制寄存器掩码与陷阱帧偏移埋在未经验证的汇编或 C 宏里。Keel 采用由 CI <code>tools/lint_hygiene</code> 强制审计的 <strong>70/30 形式化 <code>arch/</code> 分层</strong>（纯 Taut 占比须 <code>>= 65%</code>）：'
    )}</p>
    <ul class="doc-list">
      <li>${t('<strong>70% Verified Pure-Taut <code>arch/</code> (2,409 LOC)</strong>: <code>arch/layout.taut</code> proves struct sizes and offsets at compile time via <code>T.type.size</code> / <code>T.type.offset_of</code>; <code>arch/riscv64.taut</code> and <code>arch/aarch64.taut</code> verify Sv39 and Stage-1 W^X/PXN/UXN PTE construction and CSR/sysreg decoding; <code>arch/mcu32.taut</code> verifies Cortex-M4 MPU <code>RBAR</code>/<code>RASR</code> and RV32 PMP encoding.', '<strong>70% 形式化纯 Taut <code>arch/</code>（2,409 行）</strong>：<code>arch/layout.taut</code> 在编译期通过 <code>T.type.size</code> / <code>T.type.offset_of</code> 校验结构体偏移；<code>arch/riscv64.taut</code> 与 <code>arch/aarch64.taut</code> 验证 Sv39 / Stage-1 W^X/PXN/UXN 页表构造与异常解码；<code>arch/mcu32.taut</code> 覆盖 Cortex-M4 MPU 与 RV32 PMP 编码。')}</li>
      <li>${t('<strong>30% Hardware-Mandatory <code>.S</code> Stubs (1,014 LOC across 4 ISAs)</strong>: strictly limited to privileged instructions (<code>sret</code>/<code>eret</code>, <code>satp</code>/<code>TTBR0_EL1</code> write, register save/restore). Both 64-bit HALs assemble directly in ~2 ms via Zero-Clang <code>kova as</code>.', '<strong>30% 硬件必需 <code>.S</code> 极简桩（4 架构合计 1,014 行）</strong>：严格只保留特权指令（<code>sret</code>/<code>eret</code>、页表基址切换与寄存器上下文保存），64 位 HAL 直接由零 Clang <code>kova as</code> 在约 2 毫秒内完成汇编。')}</li>
      <li>${t('<strong>Target-Width Nominal Types (<code>core/types.taut</code>)</strong>: all addresses and byte counts (<code>PhysAddr</code>, <code>VirtAddr</code>, <code>MmioAddr</code>, <code>ByteLen</code>, <code>Ppn</code>, <code>Mcu32Addr</code>) use target-width <code>USize</code>/<code>ISize</code> (32-bit on MCU, 64-bit on RV64/AArch64) with zero runtime overhead.', '<strong>目标字宽名义类型（<code>core/types.taut</code>）</strong>：所有物理/虚拟/MMIO 地址与字节长度统一采用目标字宽 <code>USize</code>/<code>ISize</code>（MCU 为 32 位，RV64/AArch64 为 64 位），零字节运行时开销。')}</li>
    </ul>`

  const s3 = `
    <p>${t(
      'Commit <code>c586840</code> lands the <strong>Phase 3D.1 <code>SharedRing</code> R1–R3 vertical slice</strong> plus the <strong>SQ/CQ <code>SYS_RING_SUBMIT</code> observation sufficiency proof</strong> — eliminating runtime defensive checks while strengthening both compile-time typestate safety and Lean 4 end-to-end FIFO guarantees:',
      '提交 <code>c586840</code> 完成了 <strong>Phase 3D.1 <code>SharedRing</code> R1–R3 全栈纵向切片</strong>与 <strong>SQ/CQ <code>SYS_RING_SUBMIT</code> 观测充分性证明</strong>，既删掉冗余运行时检查，又同步强化编译期线性状态机与 Lean 4 端到端队列定理：'
    )}</p>
    <dl class="rows">
      <div>
        <dt>${t('R1 · Refined RingBase & @layout.niche RingTicket', 'R1 · 精化 RingBase 与 @layout.niche 票据')}</dt>
        <dd>${t('Introduces refined nominal <code>RingBase</code>, <code>RingHdrField</code>, <code>RingSlotIdx</code>, and niche-packed <code>@layout.niche RingTicket</code> in <code>core/types.taut</code>. Converting <code>SharedRingArena</code> helpers to <code>RingBase</code> deletes <code>ring_base_ok</code> and all <strong>13 redundant runtime guards</strong> (<code>core/ring.taut</code> trimmed 625 → 598 LOC).', '在 <code>core/types.taut</code> 新增精化名义类型 <code>RingBase</code>、<code>RingHdrField</code>、<code>RingSlotIdx</code> 与空洞压缩的 <code>@layout.niche RingTicket</code>。将 <code>SharedRingArena</code> 内部函数迁移至 <code>RingBase</code> 后直接删去 <code>ring_base_ok</code> 与全部 <strong>13 处冗余运行时检查</strong>（<code>core/ring.taut</code> 由 625 行降至 598 行）。')}</dd>
      </div>
      <div>
        <dt>${t('R2 · Inductive Queue & 32-Bit Rollover Lean 4 Proofs', 'R2 · 归纳队列模型与 32 位回绕 Lean 4 证明')}</dt>
        <dd>${t('Adds Section 19 (+13 theorems: <code>408 → 421</code> metatheory, <strong>595/595</strong> clean axioms, <strong>216/216</strong> manifest obligations per target, 0 stripped) proving RV64 & AArch64 exact-type discharges for <code>ring_claim_ready</code> / <code>ring_pop_ready</code>, capacity conservation (<code>0 <= len <= 16</code>), wrap-safe FIFO equivalence across <code>0xFFFFFFFF → 0</code>, and byte-for-byte state preservation on <code>RingFull</code> / <code>RingEmpty</code>.', '在 <code>KeelMetatheory.lean</code> 第 19 节新增 13 条定理（元理论 <code>408 → 421</code>，总计 <strong>595/595</strong> 零 sorry、每目标 <strong>216/216</strong> 义务全覆盖），证明 <code>ring_claim_ready</code> / <code>ring_pop_ready</code> 的 RV64/AArch64 精确类型消解、容量守恒（<code>0 <= len <= 16</code>）、跨越 <code>0xFFFFFFFF → 0</code> 的回绕 FIFO 等价性，以及满/空失败时的逐字节状态不变性。')}</dd>
      </div>
      <div>
        <dt>${t('R3 · Zero-Heap @linear MPSC Reservation Typestate', 'R3 · 零堆 @linear MPSC 预留线性状态机')}</dt>
        <dd>${t('Adds Pass-5 erased <code>@ffi.repr(C) @linear pub ghost record RingReservation</code> &amp; <code>WrittenReservation</code> (with D-63 package-private fields) + <code>@verify.gate</code> protocol <code>mpsc_claim → mpsc_write → mpsc_try_publish</code> / <code>mpsc_publish_retry</code>, preserving <code>@mem.no_heap</code>, <code>live=0</code>, and 0 undefined symbols. Backed by ModelCheck pair 16 (<strong>32/32</strong> exhaustive BFS).', '引入 Pass-5 零字节擦除的 <code>@ffi.repr(C) @linear pub ghost record RingReservation</code> / <code>WrittenReservation</code>（带 D-63 包内私有字段）与 <code>@verify.gate</code> 门禁 <code>mpsc_claim → mpsc_write → mpsc_try_publish</code> 协议，全程保持 <code>@mem.no_heap</code> 与 0 未定义符号，并新增第 16 对模型检查（<strong>32/32</strong> 穷举 BFS）。')}</dd>
      </div>
      <div>
        <dt>${t('SQ/CQ Observation Sufficiency (KernelErr.RingEnqueuedCqFull)', 'SQ/CQ 观测充分性（RingEnqueuedCqFull = 18）')}</dt>
        <dd>${t('Introduces <code>KernelErr.RingEnqueuedCqFull = 18</code> and pure <code>@verify.checkfree @verify.pin</code> classifier <code>ring_submit_classify</code> wired into <code>kernel/trap.taut</code> &amp; <code>user/ksh.taut</code>, raising strict-wired pins to <strong>97/97</strong> and proving <code>keel_ring_submit_tripartite</code> &amp; <code>keel_ring_submit_observation_sufficient</code> in Lean 4.', '新增 <code>KernelErr.RingEnqueuedCqFull = 18</code> 及纯函数 <code>@verify.checkfree @verify.pin</code> 分类器 <code>ring_submit_classify</code> 并直接接入 <code>kernel/trap.taut</code> 与 <code>user/ksh.taut</code>，源码钉增至 <strong>97/97</strong>，并在 Lean 4 中证出三元完备与观测充分性定理。')}</dd>
      </div>
    </dl>`

  const s4 = `
    ${callout(
      'info',
      'D-53 Strict Per-Layer Reporting',
      'D-53 严格分层独立列报',
      'Keel never sums L0/L1 SMT obligations, source pins, model checks, and Lean 4 theorems into a single conflated number. Every tier is audited independently.',
      'Keel 从不把 L0/L1 静态证明、源码词法钉、模型检查与 Lean 4 定理混加成单一总数；每一层都独立审计并给出明确可信边界。'
    )}
    ${table(
      [
        ['Verification Layer', '验证层级'],
        ['Scope & Gate Command', '覆盖范围与命令'],
        ['Verified Count', '实测结果'],
      ],
      [
        ['Tier 1 · L0 + L1 SMT', '<code>taut check --warn-redundant-checks</code> across <code>mcu32</code>, <code>bare</code>, <code>micro</code> &amp; <code>ksh</code>', ['0 Unknown · 0 warnings across all 4 profiles', '全部 4 档位 0 Unknown · 0 告警']],
        ['Tier 1 · Native Source Pins', '<code>./build/tools/check_pins --min-pins 97 --self-test</code>', ['97 / 97 strict-wired (0 drifted, 0 unwired)', '97 / 97 全部接入调用图（0 漂移）']],
        ['Tier 2 · Exhaustive ModelCheck', '<code>taut modelcheck verify/model_check{,_m2,_m3,_m4}.taut</code>', ['32 / 32 PASS (16 safety + 16 fault controls)', '32 / 32 通过（16 安全 + 16 故障对照）']],
        ['Tier 3 · Direct Lean 4 (v4.36.0)', '<code>./build/tools/verify_lean4</code> (<code>TautSpecDefs{,A64}</code> + <code>KeelMetatheory</code>)', ['595 / 595 theorems (87 RV64 + 87 A64 + 421 meta · 216/216 obls/target · 0 sorry)', '595 / 595 定理（87 RV64 + 87 A64 + 421 元理论 · 0 sorry）']],
        ['Live Exploit Audit', '<code>ksh</code> <code>audit</code> in real U-mode / EL0 on QEMU', ['8 / 8 hostile probes rejected (Red-Team 0C/0H/0M)', '8 / 8 恶意越权探针拦截（红队 0C/0H/0M）']],
      ],
      ['Keel v0.4.0 D-53 per-layer formal verification matrix', 'Keel v0.4.0 D-53 分层形式化验证矩阵']
    )}`

  const s5 = `
    <p>${t(
      'Boot either RISC-V 64 or AArch64 directly from a fresh checkout using Zero-Clang Kova (<code>tools/boot_qemu/main.taut</code> auto-builds any missing images):',
      '在全新检出的仓库中用零 Clang Kova 一键构建并启动 RISC-V 64 或 AArch64（<code>tools/boot_qemu/main.taut</code> 自动补齐缺失镜像）：'
    )}</p>
    ${command(`# Boot both RV64 (Sv39) and AArch64 (EL1 Stage-1) + run 11 boot self-tests + 8/8 exploit audit
taut run tools/boot_qemu/main.taut

# Interactive U-mode/EL0 shell (keel> prompt)
KEEL_ARCH=riscv64 KEEL_INTERACTIVE=1 taut run tools/boot_qemu/main.taut
KEEL_ARCH=aarch64 KEEL_INTERACTIVE=1 taut run tools/boot_qemu/main.taut

# Build & boot 32-bit MCU profile (Cortex-M4 + RV32IMAC)
./build/tools/boot_qemu --profile mcu32 --arch all --build`)}
    ${table(
      [
        ['ksh Command', 'ksh 命令'],
        ['Kernel Subsystem Exercised', '调用的内核子系统'],
      ],
      [
        ['<code>ps</code> · <code>mem</code> · <code>caps</code>', ['Inspect tasks/ASIDs, 256-frame bitmap conservation, and 64-slot CSpace tokens', '查看任务与 ASID、256 页帧位图守恒状态与 64 槽位能力表']],
        ['<code>ls</code> · <code>cat /proc/proofs</code>', ['Read verified <code>.rodata</code> RamFS (CWE-22 path traversal rejected)', '读取经验证的 <code>.rodata</code> RamFS（自动拦截 <code>..</code> 路径穿越）']],
        ['<code>ipc</code> · <code>sched</code> · <code>ring</code>', ['4-reg zero-copy cap IPC, MCS <code>SchedContext</code> budget accounting, and <code>SharedRing</code> SQ→CQ roundtrip', '4 寄存器零拷贝能力 IPC、MCS 调度预算与 <code>SharedRing</code> SQ→CQ 往返']],
        ['<code>audit</code> · <code>halt</code>', ['Run 8 live hostile U-mode/EL0 probes (cap escalation, kernel ptr forgery, traversal, cross-CSpace) then cleanly halt via <code>CAP_POWER</code>', '从真实用户态发射 8 项恶意越权探针检验内核不变量，并通过 <code>CAP_POWER</code> 安全停机']],
      ],
      ['Interactive ksh commands in keel-micro', 'keel-micro 用户态 ksh 交互命令速查']
    )}
    <div class="doc-links">${external(repo + '/blob/main/docs/OS_TIERS.md', t('Read docs/OS_TIERS.md', '阅读 docs/OS_TIERS.md'))}${external(repo + '/blob/main/docs/WHY_FORMAL_OS.md', t('Read docs/WHY_FORMAL_OS.md', '阅读 docs/WHY_FORMAL_OS.md'))}${external(repo + '/tree/main/proofs/lean4', t('Inspect Lean 4 proofs', '查看 Lean 4 证明源码'))}</div>`

  return renderProjectDoc({
    id: 'keel',
    slug: 'architecture',
    title: ['Keel Architecture & Verification — Keel OS', 'Keel 架构与形式化验证 · Keel OS'],
    desc: [
      'Keel v0.4.0 3-tier zero-heap capability OS architecture: keel-mcu32/bare/micro budgets, 70/30 formal arch/, Phase 3D.1 SharedRing R1-R3, 595 Lean 4 theorems, 97 pins, and ksh/QEMU reference.',
      'Keel v0.4.0 三档零堆能力 OS 架构：keel-mcu32/bare/micro 体积预算、70/30 形式化 arch/、Phase 3D.1 SharedRing R1–R3、595 条 Lean 4 定理、97 源码钉与 ksh/QEMU 手册。',
    ],
    eyebrow: ['Keel v0.4.0 · Architecture & Formal Proof Manual', 'Keel v0.4.0 · 架构与形式化验证手册'],
    h1: ['Tiered Zero-Heap Capability OS Architecture', '分层零堆能力操作系统架构'],
    lead: [
      'From 3.88 KB 32-bit MCUs to a hardware-MMU microkernel — 100% Pure Taut, zero heap allocations, 70/30 formal arch/, and machine-checked Lean 4 & ModelCheck guarantees.',
      '从 3.88 KB 32 位微控制器平滑扩展至硬件 MMU 微内核——100% 纯 Taut、零内核堆分配、70/30 形式化 arch/ 层与全栈 Lean 4 + 模型检查保障。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4, s5],
  })
}

// ============================================================================
// 2. /carve/conformance/
// ============================================================================
function carveConformance() {
  const repo = github('carve')
  const toc = [
    ['pipeline', 'Compiler Architecture & Stages', '编译器架构与阶段'],
    ['conformance', 'Standards & External Parity', 'C/C++ 标准与外部套件矩阵'],
    ['verify-c', 'Pre-Optimization C Verifier', '优化前 C/C++ 验证器'],
    ['verification', '3-Tier Compiler Verification', '编译器三层形式化验证'],
    ['benchmarks', 'Benchmarks vs Apple Clang 21', '性能对照 Apple Clang 21'],
    ['cli', 'CLI Flags & Driver Guide', '命令行选项与驱动手册'],
  ]

  const s0 = `
    ${statsStrip([
      ['220 / 220', 'Official c-testsuite (100.0%)', '官方 c-testsuite 100.0% 通过'],
      ['256 / 224', 'GCC c-torture & g++.dg PASS (0 FAIL)', 'GCC c-torture 与 g++.dg 零意外失败'],
      ['140k LOC', 'Unmodified sqlite3.c bit-exact vs cc -O2', '原样 14 万行 sqlite3.c 与 cc -O2 比特一致'],
      ['1.53–5.10×', 'Faster builds & -26% to -60% RSS vs Clang 21', '编译快于 Clang 21 且内存低 26%–60%'],
    ])}
    <p>${t(
      '<strong>Carve</strong> (<code>carve</code> &amp; <code>carve++</code>) compiles ISO C89–C23 and ISO C++98–C++26 in <strong>100% Pure Taut + Kova</strong> with zero LLVM and zero C/C++/Python compiler source files. Every dialect flag parses once into one immutable <code>LangOptions</code> record so strict standard isolation (<code>-std=c89</code> through <code>-std=c++26</code>) holds deterministically across every compiler phase.',
      '<strong>Carve</strong>（<code>carve</code> 与 <code>carve++</code>）以 <strong>100% 纯 Taut + Kova</strong> 编译 ISO C89–C23 与 ISO C++98–C++26，零 LLVM、零 C/C++/Python 编译器源码。全部语言标准与方言开关只解析一次并冻结为不可变 <code>LangOptions</code>，确保 <code>-std=c89</code> 至 <code>-std=c++26</code> 在全流程严格隔离。'
    )}</p>
    ${diagram(
      'Carve zero-LLVM C/C++ compilation & pre-optimization verification pipeline',
      'Carve 零 LLVM C/C++ 编译与优化前验证管线',
      `C / C++ Source (.c / .cc / .cpp)
  ├── spec/          Live production verified kernels (145/145 exported directly to Lean 4)
  ├── options/       Single immutable LangOptions + CLI matrix + predefined macros
  ├── preproc/       8-phase ISO PP (#embed, __VA_OPT__, blue-paint hide-sets, 53 built-in STL headers)
  ├── front/         C89-C23 (_BitInt, __int128) + C++98-C++26 (concepts, coroutines, modules .pcm, P2900 contracts, reflection)
  ├── sema/          Templates, <=>, deducing this, consteval heap ◄── layout/ (LP64/LLP64/ILP32) & abi/ (Itanium _Z)
  │     └── [--verify-c] verify_c/  Pre-optimization typed AST/Sema → exact QF_BV SMT-LIB (Z3)
  ├── ir/            Carve SSA IR & opt_kir (SROA ptr_add, .nsw, final devirt, [[assume]], Itanium LSDA EH)
  └── backend/kova/  Direct Kova KIR v0.1 + in-process libkova (ABI 710) → Mach-O / ELF64 / PE-COFF`
    )}`

  const s1 = `
    <p>${t(
      'Every external suite tracks unsupported items openly in <code>tests/external/xfail.yaml</code> and <code>notapplicable.yaml</code> with fail-closed XPASS checks across all 4 CI platforms (macOS ARM64, Linux x64/ARM64, Windows x64):',
      '所有外部套件均在 <code>tests/external/xfail.yaml</code> 与 <code>notapplicable.yaml</code> 中透明登记缺口，并在 macOS ARM64、Linux x64/ARM64 与 Windows x64 四平台 CI 上强制执行失败关闭的 XPASS 门禁：'
    )}</p>
    ${table(
      [
        ['Suite / Upstream Project', '外部套件 / 真实项目'],
        ['Scope', '覆盖范围'],
        ['Measured Result', '实测结果'],
      ],
      [
        ['Official c-testsuite', '220 single-exec ISO C tests', ['220 / 220 (100.0%) bit-exact', '220 / 220（100.0%）比特一致']],
        ['GCC c-torture execute', '257 torture tests (<code>tools/run_c_torture</code>)', ['256 PASS · 0 FAIL · 1 XFAIL · 6 NA', '256 通过 · 0 失败 · 1 已知缺口 · 6 不适用']],
        ['GCC g++.dg-style C++', '225 ISO C++98–C++26 execute & negative tests', ['224 PASS · 0 FAIL · 1 XFAIL · 5 NA', '224 通过 · 0 失败 · 1 已知缺口 · 5 不适用']],
        ['SQLite v3.7.17 (sqlite3.c)', '140,456 LOC unmodified amalgamation + SQL driver', ['PASS (== cc -O2) + 989 KB Win64 .obj', '通过（与 cc -O2 比特一致）+ 989 KB Win64 .obj']],
        ['LLVM 21.1 libc++ (unmodified)', '31 probed upstream headers under <code>-stdlib=libc++</code>', ['17/31 headers clean · 15/15 runtime E2E bit-exact', '17/31 头文件通过 · 15/15 运行时比特一致']],
        ['zlib v1.3.1 · lz4 v1.10.0 · cJSON', 'Unmodified multi-TU C libraries (14,298 LOC combined)', ['100% PASS bit-exact vs cc -O2 (4 targets)', '全部 100% 与 cc -O2 比特一致（4 架构）']],
        ['Differential Fuzzer & Native E2E', '60 randomized multi-fn C17 + 200 C89–C++26 E2E', ['60 / 60 cfuzz · 200 / 200 E2E PASS', '60 / 60 差分模糊 · 200 / 200 E2E 全通过']],
      ],
      ['Carve external conformance & real-world C/C++ parity matrix', 'Carve 外部标准套件与真实 C/C++ 项目兼容性矩阵']
    )}
    ${callout(
      'note',
      'Honest Scope Boundaries',
      '坦诚的能力边界',
      '14 remaining upstream LLVM 21 <code>libc++</code> headers (<code>&lt;variant&gt;</code>, <code>&lt;optional&gt;</code>, <code>&lt;vector&gt;</code>, <code>&lt;ranges&gt;</code>, etc.), C99 <code>_Complex</code>, and stencil SLP auto-vectorization are tracked transparently in <code>docs/ROADMAP.md</code>.',
      '上游 LLVM 21 <code>libc++</code> 剩余 14 个头文件（如 <code>&lt;variant&gt;</code>、<code>&lt;optional&gt;</code>、<code>&lt;vector&gt;</code>、<code>&lt;ranges&gt;</code>）、C99 <code>_Complex</code> 与模板化自动向量化已透明记录于 <code>docs/ROADMAP.md</code>。'
    )}`

  const s2 = `
    <p>${t(
      'Optimizing C compilers routinely fold away signed overflow checks (like <code>a + 1 &gt; a</code>) before downstream static analyzers ever run. <code>carve --verify-c</code> encodes typed C integer functions and C++26 P2900 <code>pre</code>/<code>post</code>/<code>contract_assert</code> contracts directly from pre-optimization AST/Sema into exact bit-accurate <code>QF_BV</code> SMT-LIB:',
      '传统优化编译器常在静态分析前就把 <code>a + 1 &gt; a</code> 这类有符号溢出折叠掉。<code>carve --verify-c</code> 直接在优化前的带类型 AST/Sema 上把纯 C 整数函数与 C++26 P2900 契约编码为精确位宽 <code>QF_BV</code> SMT-LIB：'
    )}</p>
    ${snippet(
      'tests/verify_c/pick.c',
      `int pick(int a, int b) {
    return a + 1 > a ? (a <= b ? a : b) : a;
}`
    )}
    ${command(`# 1. ISO C17 (signed overflow = UB) catches a+1 overflow BEFORE optimization:
./carve --verify-c -std=c17 --fn pick tests/verify_c/pick.c
# -> REFUTED pick (ub_signed_overflow) [witness: a=2147483647, b=0]

# 2. Wraparound (-fwrapv) + functional contract refutes with concrete counterexample:
./carve --verify-c -std=c17 -fwrapv --fn pick --contract "result <= a && result <= b" tests/verify_c/pick.c
# -> REFUTED pick (contract_violation) [witness: a=2147483647, b=-2147483393 -> result=2147483647]

# 3. Clean pure-C suite proves 16/16 UB-free across entire QF_BV domain:
./carve --verify-c -std=c17 tests/verify_c/clean_int_suite.c`)}`

  const s3 = `
    ${table(
      [
        ['Tier / Gate', '验证层与门禁'],
        ['Verified Properties', '验证内容'],
        ['Result', '结果'],
      ],
      [
        ['Tier 1 · Static SMT Proofs', 'Unified D-08 checked overflow & narrowing across <code>spec/</code>, <code>layout/</code>, <code>options/</code>, <code>abi/</code>; cuts Kova overflow traps by 46.5% (1,529 → 818)', ['6,085+ proofs · 0 errors', '6,085+ 静态证明 · 0 错误']],
        ['Tier 2 · Model Checking', '7 compiler protocols: PP hide-set, <code>#pragma pack</code> stack, Multi-TU linkage, C11 CAS, C++ RAII LIFO unwind, <code>__cxa_guard</code> once-init, C++26 <code>inplace_vector</code>', ['14 / 14 PASS (7 safety + 7 fault)', '14 / 14 通过（7 安全 + 7 故障）']],
        ['Tier 3 · Direct Lean 4', '145 live-exported certificates from <code>spec/carve_spec.taut</code> + 85 universal theorems in <code>CarveMetatheory.lean</code> (standard axioms only)', ['230 / 230 Lean 4 (0 sorry)', '230 / 230 零 sorry 定理']],
        ['Source Pins & Nominal Types', 'Token-hash pins (<code>verify/pins.txt</code>) + 57 nominal <code>type</code> handles + 31 <code>@ffi.repr(UInt8)</code> tag enums', ['72 / 72 wired pins PASS', '72 / 72 源码钉全部通过']],
      ],
      ['Carve 3-tier formal verification summary', 'Carve 三层形式化验证汇总']
    )}`

  const s4 = `
    <p>${t(
      'Measured natively on macOS ARM64 (Apple Silicon) against Apple Clang 21.0 across 8 real C &amp; C++ workloads with mandatory 100% bit-exact stdout checksum parity at both <code>-O2</code> and <code>-O3</code>:',
      '在 macOS ARM64（Apple Silicon）上实测对比 Apple Clang 21.0，覆盖 8 项真实 C 与 C++ 工作负载（-O2 与 -O3 共 16 组 100% 输出校验和比特一致）：'
    )}</p>
    <ul class="doc-list">
      <li>${t('<strong>Compile speed (8/8 wins)</strong>: <code>1.53×–5.10×</code> faster at <code>-O2</code> and <code>1.67×–5.01×</code> faster at <code>-O3</code> (e.g., C++20 Concepts/Ranges query compiles in 90.2 ms vs Clang 453.6 ms).', '<strong>编译速度（8/8 全胜）</strong>：<code>-O2</code> 下快 <code>1.53×–5.10×</code>，<code>-O3</code> 下快 <code>1.67×–5.01×</code>（例如 C++20 Concepts/Ranges 解析器仅需 90.2 ms，Clang 为 453.6 ms）。')}</li>
      <li>${t('<strong>Peak compiler RSS (8/8 wins)</strong>: <code>26%–60%</code> lower memory (<code>17.6–76.4 MiB</code> vs Clang <code>43.8–115.4 MiB</code>).', '<strong>编译器峰值内存（8/8 全胜）</strong>：内存占用低 <code>26%–60%</code>（<code>17.6–76.4 MiB</code> 对照 Clang <code>43.8–115.4 MiB</code>）。')}</li>
      <li>${t('<strong>Runtime parity</strong>: beats Apple Clang 21.0 on 4/8 workloads at <code>-O2</code> (<code>0.90×–0.97×</code>) and 3/8 at <code>-O3</code> (<code>rw06_cxx20_json_fmt</code> <code>0.93×</code>, <code>rw02_json</code> <code>0.98×</code>, <code>rw05</code> <code>0.99×</code>); Clang stays faster on <code>rw07_cxx23_mdspan</code> NEON stencil vectorization.', '<strong>运行性能</strong>：<code>-O2</code> 下 4/8 项快于 Clang 21.0，<code>-O3</code> 下 3/8 项更快（<code>rw06_cxx20_json_fmt</code> <code>0.93×</code>）；Clang 在 <code>rw07_cxx23_mdspan</code> NEON 自动向量化上保持领先。')}</li>
    </ul>`

  const s5 = `
    ${table(
      [
        ['Flag Group', '选项分类'],
        ['Supported Flags', '支持的命令行选项'],
      ],
      [
        ['Standards', '<code>-std=c89|c99|c11|c17|c23|c2y|gnu17|gnu23</code> · <code>-std=c++98|c++11|c++14|c++17|c++20|c++23|c++26|gnu++20</code> · <code>-ansi</code>'],
        ['Dialect & Contracts', '<code>-fwrapv</code> · <code>-ftrapv</code> · <code>-fno-exceptions</code> · <code>-fno-rtti</code> · <code>-fcontracts</code> · <code>-fcontract-semantic=ignore|observe|enforce|quick_enforce</code> · <code>-freflection</code> · <code>-ffreestanding</code>'],
        ['C++20 Modules BMI', '<code>--precompile</code> (deterministic <code>.pcm</code>) · <code>-fmodule-file=M=path.pcm</code> · <code>-fprebuilt-module-path=dir</code>'],
        ['Pre-Opt Verifier', '<code>--verify-c</code> · <code>--fn &lt;name&gt;</code> · <code>--contract &lt;expr&gt;</code> · <code>--json</code>'],
        ['Codegen & Cross', '<code>-E</code> · <code>-S</code> (<code>.kir</code>) · <code>-c</code> (<code>.o</code>/<code>.obj</code>) · <code>-O0..-O3|-Os|-Oz</code> · <code>-gdwarf-5</code> · <code>--verify</code> · <code>--target=darwin-arm64|linux-amd64|linux-arm64|windows-amd64|linux-riscv64|wasm32</code>'],
      ],
      ['Carve & carve++ CLI driver switch matrix', 'Carve 与 carve++ 命令行选项矩阵']
    )}
    ${command(`# Build carve & carve++ (Zero LLVM)
taut build cmd/carve/main.taut --backend kova --opt O2 -o carve && ln -sf carve carve++

# Compile C23 / C++20 / multi-TU C libraries
./carve -std=c23 -O2 tests/c_conformance/05_c23_features.c -o demo && ./demo
./carve++ -std=c++20 -O2 tests/cxx_realworld/rw05_cxx20_concepts_ranges_parser.cpp -o query && ./query`)}
    <div class="doc-links">${external(repo + '/blob/main/docs/CONFORMANCE.md', t('Full docs/CONFORMANCE.md', '查看完整 docs/CONFORMANCE.md'))}${external(repo + '/blob/main/docs/ROADMAP.md', t('Read docs/ROADMAP.md', '阅读 docs/ROADMAP.md'))}${external(repo + '/tree/main/verify_c', t('Browse verify_c/ source', '浏览 verify_c/ 源码'))}</div>`

  return renderProjectDoc({
    id: 'carve',
    slug: 'conformance',
    title: ['Carve Conformance, Verifier & CLI — Carve', 'Carve 兼容性、验证器与命令行 · Carve'],
    desc: [
      'Carve C89-C23 & C++98-C++26 compiler stages, standards parity (220/220 c-testsuite, 256 c-torture, 224 g++.dg, unmodified sqlite3.c), pre-opt --verify-c verifier, and CLI driver guide.',
      'Carve C89–C23 与 C++98–C++26 编译架构、标准测试矩阵（220/220 c-testsuite、256 c-torture、224 g++.dg、原样 sqlite3.c）、--verify-c 整数验证器与 CLI 手册。',
    ],
    eyebrow: ['Carve · ISO C23 & C++26 Reference Manual', 'Carve · ISO C23 与 C++26 兼容与验证手册'],
    h1: ['Standards Parity, Pre-Opt C Verifier & CLI', '标准兼容性、优化前验证与命令行指南'],
    lead: [
      'Standalone ISO C89–C23 & C++98–C++26 compiler built on Pure Taut + Kova with zero LLVM, bit-exact sqlite3.c & upstream libc++ coverage, and pre-optimization QF_BV C verification.',
      '基于纯 Taut + Kova 构建的零 LLVM 独立 C/C++ 编译器：原样编译 14 万行 sqlite3.c 与上游 libc++，并在优化前执行精确位向量 C 语义验证。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4, s5],
  })
}

// ============================================================================
// 3. /gantry/conformance/
// ============================================================================
function gantryConformance() {
  const repo = github('gantry')
  const toc = [
    ['architecture', 'Compiler & Zero-Go Pipeline', '零 Go 工具链编译管线'],
    ['conformance', '$GOROOT/test & Stdlib Parity', 'GOROOT 与标准库兼容矩阵'],
    ['runtime', 'Goroutines, GC & Zero-cgo CFunc', '协程、GC 与零 cgo 互操作'],
    ['p9ir', 'In-Process Plan 9 Assembly', '进程内 Plan 9 汇编桥接'],
    ['verification', '3-Tier Proofs & 6-Compiler Suite', '三层验证与六编译器基准'],
    ['cli', 'CLI & Target Matrix', '命令行与跨平台矩阵'],
  ]

  const s0 = `
    ${statsStrip([
      ['500 / 500', 'CI $GOROOT/test baseline (Go 1.24–1.27)', 'CI $GOROOT/test 跨版本基线全通过'],
      ['1,447 / 1,616', 'Full 12-subdir $GOROOT/test (89.5%)', '全量 12 子目录 $GOROOT/test 通过率'],
      ['14 / 19', 'Workloads beating Stock Go 1.27 (6/6 conc & HTTP)', '项基准胜过 Go 1.27（并发与 HTTP 6/6 全胜）'],
      ['51.8 ms · 36 KB', '#1 Cold multi-pkg build & #1 binary size', '冷构建速度第一与二进制体积第一'],
    ])}
    <p>${t(
      '<strong>Gantry</strong> compiles Go 1.24–1.28 packages, goroutines, channels, POSIX networking, and Plan 9 <code>.s</code> assembly directly into 36–246 KB signed native executables via Kova — with <strong>zero local <code>go</code> binary, zero LLVM, and a 100% Pure-Taut Go runtime (0 <code>.c</code> files)</strong>.',
      '<strong>Gantry</strong> 通过 Kova 将 Go 1.24–1.28 包、协程、通道、POSIX 网络与 Plan 9 <code>.s</code> 汇编直接编译为 36–246 KB 原生可执行文件——<strong>无需本地 <code>go</code> 工具链、零 LLVM，运行时 100% 纯 Taut（0 个 <code>.c</code> 文件）</strong>。'
    )}</p>
    ${diagram(
      'Gantry Go 1.24–1.28 → Go-MIR → Kova KIR native compilation flow',
      'Gantry Go 1.24–1.28 经 Go-MIR 与 Kova KIR 直出原生程序管线',
      `Go Source (.go + go.mod)  +  Plan 9 Assembly (*_arm64.s / *_amd64.s / *_riscv64.s)
          │                                         │
          ▼                                         ▼ (in-process)
  front/ (Lexer, Parser, Type2-aligned Sema,   taut-lang/p9ir (6-arch Plan 9 → KIR)
          600-bit const_big, go.mod gating)         │
          ▼                                         │
  mir/ (Go-MIR, Phase-2 stackless coroutines,       │
        BceCert, opt_inline, Switch jump tables,    │
        cert.taut fail-closed per-compile auditor)  │
          ▼                                         ▼
  backend/kova/ ──▶ Kova KIR + ThinLTO(gantry_rt.kbc, 0 .c) ──▶ Mach-O / ELF64 / PE32+ (36–246 KB)`
    )}`

  const s1 = `
    ${table(
      [
        ['Conformance Suite', '兼容性测试套件'],
        ['Scope', '覆盖范围'],
        ['Measured Result', '实测结果'],
      ],
      [
        ['CI $GOROOT/test Baseline', 'Cross-version Go 1.24–1.27 regression baseline (<code>tests/goroot_baseline.txt</code>)', ['500 / 500 PASS (100.0% · 0 timeouts)', '500 / 500 通过（100.0% · 0 超时）']],
        ['Full-Tree $GOROOT/test (Go 1.27.4)', 'All 12 subdirectories (<code>// run</code> + <code>// compile</code>) with YAML manifests', ['1,447 / 1,616 (89.5% · 97.0% compile)', '1,447 / 1,616（89.5% · 编译测试 97.0%）']],
        ['In-Repo Stdlib Gate (<code>tests/std_compat</code>)', '44 stdlib packages across Go 1.24–1.27 (incl. <code>encoding/json</code>, <code>crypto/*</code>, <code>compress/*</code>, <code>math/big</code>)', ['44 / 44 PASS (100.0%)', '44 / 44 全通过（100.0%）']],
        ['External Unmodified <code>llgo2/test/std</code>', '13 core gate + all 181 external packages via <code>./gantry test</code>', ['13 / 13 core (100%) · 84 / 179 overall', '核心 13 / 13（100%）· 全量 84 / 179']],
        ['Untouched GOROOT <code>syntax + types2</code>', '16 <code>syntax</code> files (~7.4k LOC) + 66–69 <code>types2</code> files natively executed', ['100% identical across Go 1.24–1.27', 'Go 1.24–1.27 四版本 100% 一致运行']],
        ['Real-World <code>cpunion/wasmvm</code>', 'Untouched multi-package Go codebase + 64,902 Wasm Core 3.0 spec commands', ['20 pkgs (643 tests) PASS · 4.8 MiB RSS', '20 个包（643 项测试）通过 · 4.8 MiB 内存']],
      ],
      ['Gantry Go 1.24–1.27 conformance & real-world codebase matrix', 'Gantry Go 1.24–1.27 标准与真实工程兼容矩阵']
    )}`

  const s2 = `
    <ul class="doc-list">
      <li>${t('<strong>Phase-2 Stackless Coroutines &amp; Cooperative M:N Scheduler</strong>: MIR state-machine splitting (<code>mir/coro.taut</code>), <code>TrySync</code> fast path, 56 B recycled waiter queues, fair multi-case <code>select</code> with epoch wakeups, and 3-state atomic futex mutexes (<code>Mutex3State</code> proved deadlock-free) sweep <strong>6/6 concurrency &amp; TCP HTTP benchmarks</strong> vs Go 1.27.4, LLGo, LLGo2, TinyGo, and Marmot.', '<strong>Phase-2 无栈协程与协作式 M:N 调度器</strong>：MIR 状态机拆分（<code>mir/coro.taut</code>）、<code>TrySync</code> 同步快路径、56 字节复用等待队列、零丢失唤醒的公平多路 <code>select</code> 与三态原子互斥锁（<code>Mutex3State</code> 已证无死锁），在 <strong>6/6 并发与 HTTP 基准</strong>中全面领先 Go 1.27.4、LLGo、LLGo2、TinyGo 与 Marmot。')}</li>
      <li>${t('<strong>64 KiB TLAB Tricolor Mark-Sweep GC &amp; Kova <code>KSM0</code> StackMaps</strong>: exact 32 B headers (<code>pack_bits[UInt32]</code>), backward-CFG dead-root killing, two-pass finalizers, continuous Poisson heap profiler, and zero-relocation <code>.rodata</code> RTTI powering <code>reflect</code> &amp; <code>encoding/json</code>.', '<strong>64 KiB TLAB 三色标记清除 GC 与 <code>KSM0</code> 栈图</strong>：精确 32 字节对象头（<code>pack_bits[UInt32]</code>）、反向数据流死根消除、两阶段终结器、泊松堆采样器，以及驱动 <code>reflect</code> 与 <code>encoding/json</code> 的零重定位 <code>.rodata</code> RTTI。')}</li>
      <li>${t('<strong>Zero-cgo Standard-Go Interop (<code>gantry.CFunc[F]</code>)</strong>: defined as <code>*[0]F</code> (100% <code>go vet</code> &amp; <code>gopls</code> clean, 1-word <code>PtrBytes=0</code>), synthesizes C-ABI trampolines automatically while statically rejecting capturing closures (<code>E_CFUNC_CLOSURE</code>), running <code>qsort</code> callbacks <strong>5.71× faster</strong> than cgo.', '<strong>零 cgo 原生 C / <code>stdcall</code> 互操作（<code>gantry.CFunc[F]</code>）</strong>：定义为合法标准 Go 类型 <code>*[0]F</code>（100% 通过 <code>go vet</code>），自动合成 C-ABI 回调跳板并静态拒绝捕获闭包，<code>qsort</code> 回调比 cgo 快 <strong>5.71×</strong>。')}</li>
    </ul>`

  const s3 = `
    <p>${t(
      'Go packages containing handwritten Plan 9 assembly (<code>*_arm64.s</code>, <code>*_amd64.s</code>, <code>*_riscv64.s</code>, including untouched GOROOT <code>internal/bytealg/*.s</code>) are lowered in-process via <a href="/p9ir/architecture/">p9ir</a> directly into the same Kova KIR module — zero <code>go tool asm</code>, zero <code>cc</code>, zero LLVM.',
      '包含手写 Plan 9 汇编（<code>*_arm64.s</code>、<code>*_amd64.s</code>、<code>*_riscv64.s</code> 及未修改的标准库 <code>internal/bytealg/*.s</code>）的 Go 包由进程内 <a href="/p9ir/architecture/">p9ir</a> 直接翻译并并入同一 Kova KIR 模块，全程零外部汇编器。'
    )}</p>`

  const s4 = `
    ${table(
      [
        ['Verification Layer', '验证层级'],
        ['Scope', '覆盖内容'],
        ['Measured Result', '实测结果'],
      ],
      [
        ['Tier 1 · Static Contracts', '39 direct-production <code>kernels</code> + <code>layout/</code> + <code>runtime/</code> (643 proofs, <code>247 .nsw / 0 .ovf</code> across 4 targets) + <code>cmd/gantry</code>', ['7,205+ proofs · 0 .ovf traps', '7,205+ 静态证明 · 0 运行时溢出陷阱']],
        ['Tier 2 · Model Checking & Certs', '10 concurrency/GC/unwind protocols (<code>Mutex3State</code>, <code>JmpShadowUnwindState</code>, <code>TricolorGcState</code>, <code>MtCoroLockState</code>) + fail-closed per-compile BCE/Escape/Defer cert auditor', ['22 / 22 ModelCheck PASS', '22 / 22 模型检查通过']],
        ['Tier 3 · Direct Lean 4 & Pins', '47 exported from <code>kernels/kernels.taut</code> + 42 <code>GantryMetatheory.lean</code> + Marmot SHA-256 &amp; native <code>@verify.pin</code>', ['89 Lean 4 (0 sorry) · 60 SHA-256 + 32 @verify.pin', '89 条 Lean 4 零 sorry · 60 + 32 源码钉']],
      ],
      ['Gantry 3-tier formal verification summary', 'Gantry 三层形式化验证汇总']
    )}`

  const s5 = `
    ${table(
      [
        ['Command', '命令'],
        ['Description', '功能说明'],
      ],
      [
        ['<code>gantry build &lt;dir|file.go&gt; [-o out] [--target t] [--opt O0..Oz]</code>', ['Compile multi-file Go packages, <code>go.mod</code> imports &amp; Plan 9 <code>.s</code> to native Mach-O / ELF64 / PE32+', '将多文件 Go 包、本地 <code>go.mod</code> 依赖与 Plan 9 <code>.s</code> 直接编译为原生程序']],
        ['<code>gantry run &lt;dir|file.go&gt;</code>', ['Build and run immediately, cleaning up temporary output', '一键编译并立即运行']],
        ['<code>gantry check &lt;dir|file.go&gt; [--target t]</code>', ['Type-check, lower to Go-MIR, audit BCE/Escape/Defer certs, and verify KIR', '类型检查、降级 MIR、审计优化证书并验证 KIR']],
        ['<code>gantry test [-v] [-run pat] &lt;pkg&gt;</code>', ['Discover <code>*_test.go</code>, synthesize Go <code>testing</code> harness, and execute natively', '自动发现并原生运行标准 Go <code>*_test.go</code> 测试套件']],
        ['<code>gantry toolchain &lt;path|fetch|probe&gt; [1.24..1.28]</code>', ['Resolve cached Go stdlib sources or fetch <code>go&lt;ver&gt;.src.tar.gz</code> without installing Go', '免安装 Go 工具链自动解析或拉取官方标准库源码']],
      ],
      ['Gantry CLI command reference', 'Gantry CLI 子命令参考']
    )}
    <div class="doc-links">${external(repo + '/blob/main/docs/DESIGN.md', t('Read docs/DESIGN.md', '阅读 docs/DESIGN.md'))}${external(repo + '/blob/main/docs/CONFORMANCE.md', t('Full docs/CONFORMANCE.md', '查看完整 docs/CONFORMANCE.md'))}${external(repo + '/blob/main/docs/BENCHMARKS.md', t('6-Compiler Benchmarks', '查看六编译器基准报告'))}</div>`

  return renderProjectDoc({
    id: 'gantry',
    slug: 'conformance',
    title: ['Gantry Go 1.27 Conformance & Runtime — Gantry', 'Gantry Go 1.27 兼容性与运行时 · Gantry'],
    desc: [
      'Gantry Go 1.24-1.28 compiler & pure-Taut runtime: 500/500 CI & 1,447/1,616 full $GOROOT/test, 14/19 workloads beating Stock Go, stackless goroutines, Tricolor GC, p9ir bridge, and CLI reference.',
      'Gantry Go 1.24–1.28 编译器与纯 Taut 运行时：500/500 CI 与 1,447/1,616 全量 $GOROOT/test、14/19 基准胜 Go 1.27、无栈协程与三色 GC、p9ir 汇编桥接与 CLI 手册。',
    ],
    eyebrow: ['Gantry · Go 1.24–1.28 Native Compiler Manual', 'Gantry · Go 1.24–1.28 原生编译器手册'],
    h1: ['Go Conformance, Pure-Taut Runtime & CLI', 'Go 兼容性矩阵、纯 Taut 运行时与命令行'],
    lead: [
      'Standalone Go compiler & 0-C runtime powered by Kova and p9ir: 36–246 KB native binaries, 6/6 concurrency & HTTP benchmark sweep, and 3-tier formal proofs.',
      '由 Kova 与 p9ir 驱动的独立 Go 编译器与零 C 运行时：36–246 KB 原生产物、并发与 HTTP 6/6 全胜、以及三层形式化验证保障。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4, s5],
  })
}

// ============================================================================
// 4. /pivot/conformance/
// ============================================================================
function pivotConformance() {
  const repo = github('pivot')
  const toc = [
    ['architecture', 'Free-Threaded 3.14t & SSA-SSOT', '自由线程 3.14t 与 SSA-SSOT'],
    ['conformance', 'PEP 750/649/654 & Lib/*.py', 'Py3.14t 与官方 Lib/*.py 矩阵'],
    ['jit', 'Kova SIMD / OSR Tier-2 JIT', 'Kova SIMD 与 OSR 即时编译'],
    ['interop', 'Zero-Copy .taut, DLPack & C-API', '零拷贝 .taut、DLPack 与 C-API'],
    ['verification', 'DEF-127 QSBR Lock & Proofs', 'DEF-127 四重锁与形式化证明'],
    ['cli', 'CLI & Honest M10 Boundaries', '命令行选项与当前边界'],
  ]

  const s0 = `
    ${statsStrip([
      ['241.3×', 'Peak matmul_256 speedup (238.4× M10 = 2.15 ms)', 'matmul_256 最高提速（M10 238.4× = 2.15 ms）'],
      ['3.92×', '4-thread zero-GIL scaling (35.0× vs CPython)', '四核无 GIL 扩展比（对比 CPython 35.0×）'],
      ['48 / 48', 'Unmodified CPython 3.14 Lib/*.py mounted clean', '官方未修改 CPython 3.14 Lib/*.py 零遮蔽挂载'],
      ['52 / 52', 'Python 3.14t PEP 750/649/654 conformance PASS', 'Python 3.14t 兼容套件 52/52 全部通过'],
    ])}
    <p>${t(
      '<strong>Pivot</strong> is a free-threaded (<code>Py_GIL_DISABLED=1</code>, zero-GIL) Python 3.13t/3.14t runtime written <strong>100% in Pure Taut</strong>. It mounts unmodified official CPython 3.14 <code>Lib/*.py</code> directly, pairs a specializing bytecode VM with a Kova Wave 16 Tier-2 <code>v128</code> SIMD/FMA + OSR JIT, and supports zero-boilerplate <code>import &lt;mod&gt;.taut</code>.',
      '<strong>Pivot</strong> 是 <strong>100% 纯 Taut</strong> 编写的无 GIL 自由线程（<code>Py_GIL_DISABLED=1</code>）Python 3.13t/3.14t 运行时：直接挂载未修改的官方 CPython 3.14 <code>Lib/*.py</code>，结合特化字节码解释器与 Kova Wave 16 二级 <code>v128</code> SIMD/FMA + OSR JIT，并原生支持零胶水 <code>import &lt;mod&gt;.taut</code>。'
    )}</p>
    ${callout(
      'ok',
      'Commit b272b71 — Eliminating JIT SSA Split-Brain (SSA-SSOT)',
      '提交 b272b71 — 彻底消除 JIT SSA 双源分裂（SSA-SSOT）',
      'Pivot’s Tier-2 JIT IR builder and verifier (<code>jit/kbc_builder.taut</code>, <code>jit/verify_ir.taut</code>) now consume <code>taut-kit@21ed2889</code>’s pure zero-OS <code>kova_kbc</code> read-only SSA views (<code>.block_insts</code>, <code>.block_param_vids</code>, <code>.branch_descs</code>, <code>.const_pool</code>, <code>.vreg_pool</code>) as the Single Source of Truth — eliminating duplicated shadow SSA arrays across the JIT optimizer, guard emitter, and IR verifier.',
      'Pivot 二级 JIT 的构建器与校验器（<code>jit/kbc_builder.taut</code>、<code>jit/verify_ir.taut</code>）现已全面切换为以 <code>taut-kit@21ed2889</code> 纯零 OS <code>kova_kbc</code> 只读 SSA 视图作为唯一真相源（SSOT），彻底消灭 JIT 优化器、守卫生成器与 IR 验证器之间的重复影子 SSA 结构。'
    )}
    ${diagram(
      'Pivot free-threaded Python 3.14t + Kova SSA-SSOT JIT + 3-way zero-copy interop',
      'Pivot 自由线程 Python 3.14t + Kova SSA-SSOT JIT 与三方零拷贝互操作架构',
      `Python 3.14t (.py + Lib/*.py)    Zero-Boilerplate .taut       CPython 3.14t .c Extensions
            │                               │                              │
            ▼                               ▼ (taut build --lib shared)    ▼ (Carve / cc)
  front/ (PEP 750 t"...", PEP 649,   __pivotcache__ + PEP 3149 ABI-Tagged Native Loader
          PEP 654 except*, PEP 695)      (.pivot-314t-<os>-<arch>.{so,pyd})
            ▼                                                 │
  compiler/ → vm/ (Adaptive VM, backedge-64 OSR) ◄──deopt──► jit/ (kova_kbc SSA-SSOT + libkova -O3)
                                                               │   4×v128 FMA + BCE + SMULH + Unboxed OOP
            └───────────────────────────┬──────────────────────┘
                                        ▼
  runtime/ + capi/ (ZERO GIL · IEEE-754 NaN-boxed PyVal · 40B PyObject + PEP 703 biased RC + 256-slot QSBR · DLPack v1.0)`
    )}`

  const s1 = `
    ${table(
      [
        ['Suite', '测试套件'],
        ['Scope', '覆盖内容'],
        ['Measured Result', '实测结果'],
      ],
      [
        ['Mounted Official CPython 3.14 <code>Lib/*.py</code>', 'Zero-shadowing mount via <code>--stdlib</code> / <code>--stdlib-strict</code> + 24 differential probes', ['48 / 48 modules load · 24 / 24 0-byte diff', '48 / 48 模块零遮蔽加载 · 24 / 24 零差异']],
        ['Python 3.14t Conformance Suite', 'PEP 750 <code>t"..."</code>, PEP 649 deferred annotations, PEP 654 <code>except*</code>, PEP 695 generics, PEP 634 match, BigInt, <code>asyncio</code>', ['52 / 52 PASS (100%)', '52 / 52 全通过（100%）']],
        ['E2E + C-Ext + <code>.taut</code> + DLPack', 'Includes 2D strided <code>ndarray_ext.c</code> &amp; 3-way Python↔C↔Taut zero-copy buffer tests', ['56 / 56 PASS · 33 / 33 unit (live=0)', '56 / 56 E2E · 33 / 33 单元测试（零泄漏）']],
        ['Official CPython 3.14 <code>Lib/test</code>', 'All 398 upstream suites audited in <code>tools/run_libtest</code> with honest YAML manifests', ['13 strict PASS (101/101 methods) · 134 NA · 251 XFAIL', '13 严格全过（101/101）· 134 不适用 · 251 跟踪中']],
      ],
      ['Pivot M10 Python 3.14t & CPython Lib/test conformance scoreboard', 'Pivot M10 Python 3.14t 与官方 Lib/test 兼容矩阵']
    )}`

  const s2 = `
    <p>${t(
      'Measured on macOS ARM64 (Apple Silicon) against host CPython 3.14.8 (5-run median, exact output parity) with Pivot mounting unmodified official <code>Lib/*.py</code>:',
      '在 macOS ARM64（Apple Silicon）上实测对比宿主 CPython 3.14.8（5 轮中位数，校验输出一致，挂载未修改官方 <code>Lib/*.py</code>）：'
    )}</p>
    ${table(
      [
        ['Workload', '工作负载'],
        ['CPython 3.14.8', 'CPython 3.14.8', true],
        ['Pivot M10 JIT', 'Pivot M10 JIT', true],
        ['Speedup', '加速比', true],
      ],
      [
        ['<code>matmul_256</code> (0-annot plain <code>list[float]</code>, 4×v128 FMA+BCE)', '513.33 ms', '2.15 ms', '238.4× (241.3× M9)'],
        ['<code>taut_zero_copy_buf(500k×20)</code>', '747.32 ms', '3.82 ms', '195.8×'],
        ['<code>auto_taut_saxpy(500k×20)</code> (zero-boilerplate <code>.taut</code>)', '1260.66 ms', '6.92 ms', '182.1×'],
        ['<code>oop_particle_sim</code> (0-annot <code>class Particle</code>)', '27.45 ms', '0.32 ms', '85.0×'],
        ['<code>spectral_norm(500×20)</code>', '380.47 ms', '5.09 ms', '74.7×'],
        ['<code>nbody(5b, 200k)</code>', '527.66 ms', '7.36 ms', '71.7×'],
        ['<code>mt_compute_4T</code> (4 OS threads, zero GIL)', '2558.01 ms', '73.18 ms', '35.0× (3.92× 4T)'],
        ['<code>fib(35)</code> · <code>mandelbrot(400)</code>', '660.63 / 215.08 ms', '20.88 / 5.41 ms', '31.6× / 39.8×'],
      ],
      ['Pivot M10 Kova Tier-2 SIMD/OSR JIT benchmarks vs CPython 3.14.8', 'Pivot M10 Kova 二级 SIMD/OSR JIT 对照 CPython 3.14.8']
    )}`

  const s3 = `
    <p>${t(
      'Write normal <code>pub fn</code> functions in a <code>.taut</code> file taking <code>Int</code>, <code>Float64</code>, <code>Bool</code>, <code>Text</code>, or <code>Buffer</code> — Pivot auto-generates <code>PivotInit_&lt;mod&gt;</code>, caches a Kova <code>-O3</code> shared library under <code>__pivotcache__/</code>, and shares raw pointers zero-copy across Python, C (<code>include/Python.h</code>, 60 C-API table slots, PEP 489/703 <code>Py_MOD_GIL_NOT_USED</code>), and Taut via PEP 3118 &amp; DLPack v1.0.',
      '只需在 <code>.taut</code> 中编写普通 <code>pub fn</code>（参数支持 <code>Int</code>、<code>Float64</code>、<code>Bool</code>、<code>Text</code> 或 <code>Buffer</code>），Pivot 自动生成桥接并缓存 Kova <code>-O3</code> 动态库至 <code>__pivotcache__/</code>，并通过 PEP 3118、DLPack v1.0 与 60 槽位 CPython 3.14t C-API（<code>include/Python.h</code>）实现 Python ↔ C ↔ Taut 三方零拷贝共享内存。'
    )}</p>
    ${command(`# Import a zero-boilerplate .taut module directly from Python
./pivot -c 'import sys; sys.path.insert(0, "tests/taut_auto"); import auto_vec; print(auto_vec)'

# Run with official CPython 3.14 Lib/*.py mounted strictly (zero shadowing)
./pivot --stdlib /path/to/cpython-3.14/Lib --stdlib-strict script.py`)}`

  const s4 = `
    <ul class="doc-list">
      <li>${t('<strong>Unified D-08 Checked Overflow (0 <code>E0412</code>)</strong>: all 37 files in <code>runtime/</code> plus <code>abi/</code> pass default checked overflow &amp; narrowing checks across 4 OS/arch targets (5,700+ static proofs).', '<strong>统一 D-08 溢出与窄化检查（0 <code>E0412</code>）</strong>：<code>runtime/</code> 全部 37 个文件与 <code>abi/</code> 在 4 平台零报错通过（5,700+ 静态证明）。')}</li>
      <li>${t('<strong>DEF-127 4-Part Formal QSBR Lock</strong>: quantified 256-slot <code>abi_qsbr_min_active_epoch</code> invariant, <code>@linear QsbrLockGuard → QsbrDetachedList</code> non-reentrant detach-before-unlock teardown, and <code>@verify.gate</code> / <code>@verify.requires_gate</code> thread-spawn guard.', '<strong>DEF-127 四重形式化 QSBR 锁</strong>：全称量化 256 槽位 <code>abi_qsbr_min_active_epoch</code> 不变量、<code>@linear QsbrLockGuard → QsbrDetachedList</code> 不可重入解锁前摘链协议与 <code>@verify.gate</code> 线程创建门禁。')}</li>
      <li>${t('<strong>Tier-2 ModelCheck &amp; Tier-3 Lean 4</strong>: exhaustive NoGIL concurrency &amp; JIT deopt models (<code>proofs/nogil_protocols.taut</code>) + 233+ Direct-Production Lean 4 theorems (<code>abi/core.taut</code> direct export + <code>PivotMetatheory.lean</code>, 0 <code>sorry</code>) + live-wired <code>@verify.pin</code> &amp; SHA-256 source pins.', '<strong>Tier-2 模型检查与 Tier-3 Lean 4</strong>：无 GIL 并发与 JIT 退优化穷举模型（<code>proofs/nogil_protocols.taut</code>）、233+ 条直出生产 Lean 4 零 sorry 定理与源码词法钉。')}</li>
    </ul>`

  const s5 = `
    ${command(`pivot [file.py] [-c CODE] [--stdlib DIR] [--stdlib-strict] [--stdlib-embedded] [--no-jit] [--jit-stats] [--version]`)}
    ${callout(
      'note',
      'Honest M10 Boundaries',
      '坦诚的 M10 当前边界',
      'Remaining work tracked openly in <code>tests/conformance/xfail.yaml</code> includes full <code>compile()</code>/<code>ast</code> code objects, complete Unicode property tables, regex backreferences, a stop-the-world cycle collector atop QSBR, non-blocking <code>socket</code>/<code>ssl</code>/<code>http</code>, and Windows <code>libkova.dll</code> Tier-2 JIT.',
      '尚在推进的功能透明登记于 <code>tests/conformance/xfail.yaml</code>：完整 <code>compile()</code>/<code>ast</code> 代码对象、全量 Unicode 属性表、正则反向引用、QSBR 之上的循环引用收集器、非阻塞 <code>socket</code>/<code>ssl</code> 与 Windows <code>libkova.dll</code> 二级 JIT。'
    )}
    <div class="doc-links">${external(repo + '/blob/main/docs/CONFORMANCE.md', t('Full docs/CONFORMANCE.md', '查看完整 docs/CONFORMANCE.md'))}${external(repo + '/tree/main/jit', t('Browse jit/ SSA-SSOT source', '浏览 jit/ SSA-SSOT 源码'))}${external(repo + '/blob/main/include/Python.h', t('Inspect include/Python.h', '查看 include/Python.h'))}</div>`

  return renderProjectDoc({
    id: 'pivot',
    slug: 'conformance',
    title: ['Pivot Python 3.14t Conformance & JIT — Pivot', 'Pivot Python 3.14t 兼容性与 JIT · Pivot'],
    desc: [
      'Pivot free-threaded Python 3.14t runtime: unmodified CPython 3.14 Lib/*.py mounting, 52/52 PEP 750/649/654 conformance, Kova Tier-2 SSA-SSOT JIT (241.3x matmul_256), zero-copy .taut & C-API.',
      'Pivot 无 GIL 自由线程 Python 3.14t 运行时：官方 Lib/*.py 零遮蔽挂载、52/52 PEP 750/649/654 兼容、Kova 二级 SSA-SSOT JIT（matmul_256 提速 241.3×）、零拷贝 .taut 与 C-API。',
    ],
    eyebrow: ['Pivot · Free-Threaded Python 3.14t Manual', 'Pivot · 自由线程 Python 3.14t 手册'],
    h1: ['Conformance, Kova SSA-SSOT JIT & Interop', '兼容性矩阵、Kova SSA-SSOT JIT 与互操作'],
    lead: [
      'Zero-GIL Python 3.14t written in Pure Taut: official Lib/*.py mounting, 238–241× SIMD JIT with zero annotations, 3.92× 4-core scaling, and 3-way zero-copy Python ↔ C ↔ Taut buffers.',
      '纯 Taut 编写的无 GIL Python 3.14t：直接挂载官方 Lib/*.py、零注解 238–241× SIMD 加速、4 核 3.92× 扩展与三方零拷贝内存共享。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4, s5],
  })
}

// ============================================================================
// 5. /wasmvm/architecture/
// ============================================================================
function wasmvmArchitecture() {
  const repo = github('wasmvm')
  const toc = [
    ['layers', 'Layered Graph & @linear Security', '分层依赖与 @linear 安全状态机'],
    ['engines', '5-Tier Execution Architecture', '五层执行引擎与 Kova Tier-2'],
    ['conformance', 'Core 3.0 & WASI P1/P2/P3 Matrix', 'Core 3.0 与 WASI 规范矩阵'],
    ['verification', 'Formal Proofs & Protocols', '形式化证明与并发协议'],
    ['cli-embed', 'CLI & OOP Embedding Guide', '命令行与嵌入 API 指南'],
  ]

  const s0 = `
    ${statsStrip([
      ['259 / 259', 'Wasm Core 3.0 scripts (82,374 assertions)', 'Core 3.0 规范脚本（12 套件 82,374 断言）'],
      ['52,503', 'CoreMark 1.0 score (--tier=2 · 2.67 MiB RSS)', 'CoreMark 1.0 跑分（--tier=2 · 2.67 MiB 内存）'],
      ['11 / 11', 'Sightglass sweep vs Wasmtime & V8', 'Sightglass 11/11 全胜 Wasmtime 与 V8'],
      ['14,510', 'Machine-checked proofs (SHA-256 receipt)', '项静态证明（SHA-256 封印收据）'],
    ])}
    <p>${t(
      '<strong>WasmVM</strong> is a zero-GC (Perceus RC, <code>live=0</code>) WebAssembly Core 3.0, Component Model, WASI Preview 1/2/3, and <code>wasi-threads</code> runtime written in Pure Taut (~40,267 non-test LOC across 39 Taut files + only 2 audited C11 shims totaling 1,716 LOC). Security invariants are enforced at compile time via <code>@linear</code> typestates and <code>D-63</code> package-private encapsulation:',
      '<strong>WasmVM</strong> 是纯 Taut 编写的零 GC（Perceus RC <code>live=0</code>）WebAssembly Core 3.0、组件模型、WASI Preview 1/2/3 与多线程运行时（仅 39 个 Taut 文件 + 2 个共 1,716 行经审计的 C11 极简桩）。关键安全边界在编译期由 <code>@linear</code> 线性类型与 <code>D-63</code> 包内私有字段静态锁死：'
    )}</p>
    <ul class="doc-list">
      <li>${t('<strong><code>UnvalidatedModule → validate_module → ValidatedModule</code></strong> (<code>E0821</code> + <code>D-63</code>): every execution engine and JIT accepts only <code>ValidatedModule</code>; bypassing validation or forging inner fields fails at compile time.', '<strong><code>UnvalidatedModule → validate_module → ValidatedModule</code></strong>（<code>E0821</code> + <code>D-63</code>）：执行引擎与 JIT 仅接受 <code>ValidatedModule</code>，跳过校验或伪造内部字段在编译期直接报错。')}</li>
      <li>${t('<strong><code>WritableCodeBuf → seal_and_publish → PublishedCode</code></strong>: enforces strict W^X (<code>MAP_JIT</code> + <code>pthread_jit_write_protect_np</code> + <code>sys_icache_invalidate</code>) so JIT buffers can never be executed while writable or mutated after sealing.', '<strong><code>WritableCodeBuf → seal_and_publish → PublishedCode</code></strong>：静态强制 W^X，JIT 代码页可写时不可执行、密封后不可再写且禁止泄漏。')}</li>
      <li>${t('<strong>Minimal Audited C11 TCB (1,716 LOC)</strong>: <code>wx_shim.c</code> (W^X, 8 GiB guarded linear memory trap recovery, WASI fiber trampoline, <code>dlopen(libkova)</code>) and <code>shared_mem.c</code> (C11 atomics + POSIX futex wait-queue); all WASI P1/P2/P3 VFS, HTTP, and sockets are 100% Pure Taut.', '<strong>极简审计 C11 可信基（1,716 行）</strong>：仅保留 <code>wx_shim.c</code>（W^X、8 GiB 保护页陷阱恢复与纤维跳板）与 <code>shared_mem.c</code>（C11 原子与 futex）；全部 WASI 文件系统、HTTP 与网络均 100% 纯 Taut 实现。')}</li>
    </ul>`

  const s1 = `
    ${table(
      [
        ['Execution Tier', '执行层'],
        ['Module', '核心实现'],
        ['Role & Measured Performance', '定位与实测性能'],
      ],
      [
        ['Tier 0a · Stack Interpreter', '<code>engine/execute/interp.taut</code>', ['Full Core 3.0 reference fallback with call-depth &amp; stack-slot exhaustion guards', '完整 Core 3.0 栈式解释器兜底，带调用深度与栈槽上限防护']],
        ['Tier 0b · Register Super-VM', '<code>engine/execute/reg_interp.taut</code>', ['3-address register-slot superinstructions + zero-recursion Cheney compacting GC; sweeps Go 4.43× across 22/22 workloads', '三地址寄存器超指令 + 零递归 Cheney 整理 GC，22/22 基准均速胜 Go 4.43×']],
        ['Tier 1a · Verified ARM64 JIT', '<code>compiler/codegen/arm64_jit*.taut</code>', ['100% L0Fast-proved <code>pack_bits[UInt32]</code> encoder, 20-GPR loop RA, persistent <code>.twc</code> v6 disk cache; 50,316–51,132 CoreMark, 11/11 Sightglass', '100% L0Fast 验证的 ARM64 编码器、20 寄存器循环分配与 <code>.twc</code> v6 磁盘缓存；51,132 CoreMark、Sightglass 11/11']],
        ['Tier 1b · Verified AMD64 JIT', '<code>compiler/codegen/amd64_jit.taut</code>', ['Complete SysV x86-64 JIT with REX/SSE2/SIMD, 8 GiB guarded memory, WasmGC, <code>LOCK XADD</code>/<code>CMPXCHG</code> &amp; tail calls', '完整 SysV x86-64 JIT，覆盖 SIMD、WasmGC、原子指令与尾调用']],
        ['Tier 2 · Direct-SSA Kova JIT', '<code>compiler/codegen/kova_tier2.taut</code>', ['Lowers Wasm straight to pruned <code>.kbc</code> v1 SSA via <code>taut_kit.kova_sdk</code> + <code>libkova</code>; <strong>52,503.46 CoreMark at 2.67 MiB RSS</strong> (beats Wasmtime &amp; V8) and sweeps Sightglass <code>--tier=2</code> (<code>richards</code> 4.25 ms)', '经 <code>taut_kit.kova_sdk</code> 直降 <code>.kbc</code> v1 块参数 SSA，<strong>CoreMark 52,503.46（仅 2.67 MiB RSS）</strong>胜过 Wasmtime 与 V8，Sightglass <code>--tier=2</code> 全部通过']],
      ],
      ['WasmVM 5-tier execution engine matrix', 'WasmVM 五层执行引擎架构矩阵']
    )}`

  const s2 = `
    <p>${t(
      'All 12 official WebAssembly spec suites produce <strong>100% assertion-for-assertion identical results</strong> whether WasmVM itself is compiled with <code>--backend kova --opt O3</code> or <code>--backend llvm --opt O3</code>:',
      '全部 12 个官方 WebAssembly 规范套件在 <code>--backend kova --opt O3</code> 与 <code>--backend llvm --opt O3</code> 两种自建后端下产出 <strong>100% 逐条一致的断言结果</strong>：'
    )}</p>
    ${table(
      [
        ['Suite', '规范 / 组件套件'],
        ['Passed / Total', '通过 / 总数', true],
        ['Notes', '说明'],
      ],
      [
        ['WebAssembly Core 3.0 (259 scripts)', '64,025 / 64,025', ['100.00% (GC, EH, Tail Calls, Memory64, Multi-Memory, Relaxed SIMD)', '100.00%（完整支持 GC、异常、尾调用、Memory64 等）']],
        ['11 Extension Spec Suites (145 scripts)', '18,349 / 18,349', ['<code>memory64</code>, <code>gc</code>, <code>threads</code>, <code>multi-memory</code>, <code>wide-arithmetic</code>, <code>custom-page-sizes</code>, etc.', '涵盖 11 项扩展提案，合计 404/404 脚本 82,374 断言']],
        ['Official WASI Preview 1 (ARM64 JIT)', '72 / 72', ['14 C + 46 Rust + 12 AssemblyScript + 1,948-fn Go 1.26 guest (10.4 ms warm)', '全量 C/Rust/AS 与 Go 1.26 访客（热启动 10.4 ms）']],
        ['Official <code>wasi-threads</code>', '15 / 15', ['Real concurrent OS threads, C11 atomics, POSIX condvar futex &amp; cancellation', '真实 OS 多线程、C11 原子与 futex 唤醒']],
        ['Upstream WASI Preview 2 / 3 Components', '153 / 155', ['100% of all 153 non-mock async FS, sockets, HTTP/1.1 client &amp; <code>wasmvm serve</code>', '全部 153 个非模拟 P2/P3 异步组件 100% 原生 JIT 通过']],
      ],
      ['WasmVM official WebAssembly & WASI conformance matrix', 'WasmVM 官方 WebAssembly 与 WASI 兼容性矩阵']
    )}`

  const s3 = `
    <ul class="doc-list">
      <li>${t('<strong>14,510 Static Formal Proofs (0 diagnostics, 0 taint)</strong>: 14,112 L0Fast + 398 Z3 SMT obligations sealed in <code>docs/verification.receipt.json</code>.', '<strong>14,510 项静态形式化证明（0 报错、0 污染）</strong>：14,112 L0Fast + 398 Z3 义务，封印于 <code>docs/verification.receipt.json</code>。')}</li>
      <li>${t('<strong>8/8 Protocol Model Checks (<code>protocols/protocols.taut</code>)</strong>: 4 exhaustive safety models + 4 fault-injected controls covering W^X code-lease retirement, native GC safepoints, atomic wait/notify lost-wakeup freedom, and async byte-stream backpressure.', '<strong>8/8 并发协议模型检查（<code>protocols/protocols.taut</code>）</strong>：4 安全模型 + 4 故障对照覆盖 W^X 代码租约回收、原生 GC 安全点、原子等待无丢失唤醒与异步流背压。')}</li>
      <li>${t('<strong>Wave 5 <code>@mem.no_cow</code> Zero-CoW Execution</strong>: statically and dynamically verified <code>0 CoW</code> on hot interpreter arrays and WASI runners, with Perceus <code>live=0</code> across all 33/33 workspace tests.', '<strong>Wave 5 <code>@mem.no_cow</code> 零写时复制</strong>：热路径解释器与 WASI 运行器经静态与动态双重验证零 CoW，全部 33/33 单元测试 <code>live=0</code>。')}</li>
    </ul>`

  const s4 = `
    ${command(`# Validate & inspect any Core 2/3 or Component Model binary
./bin/wasmvm validate --profile core3 --threads module.wasm
./bin/wasmvm inspect module.wasm

# Execute with tier selection (--tier=auto|1|2), fuel metering & WASI capability sandbox
./bin/wasmvm run --backend native --tier 2 --fuel 5000 --export run module.wasm 17 1000
./bin/wasmvm run --wasi --env KEY=VAL --dir /sandbox=/tmp/work guest.wasm arg1
./bin/wasmvm run --wasi-threads --max-threads 32 threaded_guest.wasm

# Serve a WASI Preview 3 HTTP/1.1 component natively on ARM64 JIT
./bin/wasmvm serve --addr 127.0.0.1:8080 --timeout-ms 5000 p3_cli_serve_hello_world.wasm`)}
    <p>${t(
      'Embedding applications import the OOP public API (<code>vm.Engine</code>, <code>vm.Linker</code>, <code>vm.CallOptions</code>) directly in Taut or via <code>@ffi.export</code> C-ABI hooks.',
      '嵌入宿主程序可直接在 Taut 中使用 OOP 接口（<code>vm.Engine</code>、<code>vm.Linker</code>、<code>vm.CallOptions</code>），或通过 <code>@ffi.export</code> C-ABI 接入。'
    )}</p>
    <div class="doc-links">${external(repo + '/blob/main/docs/architecture.md', t('Full docs/architecture.md', '查看完整 docs/architecture.md'))}${external(repo + '/blob/main/docs/verification.receipt.json', t('Inspect SHA-256 Receipt', '查看 SHA-256 验证收据'))}${external(repo + '/tree/main/vm', t('Browse vm/ Embedding API', '浏览 vm/ 嵌入接口源码'))}</div>`

  return renderProjectDoc({
    id: 'wasmvm',
    slug: 'architecture',
    title: ['WasmVM Architecture & 5-Tier Engine — WasmVM', 'WasmVM 架构与五层执行引擎 · WasmVM'],
    desc: [
      'WasmVM zero-GC WebAssembly Core 3.0 (259/259), WASI P1/P2/P3 & Component Model runtime: 5-tier execution engines, Kova Tier-2 JIT (52,503 CoreMark, 11/11 Sightglass), @linear security, and CLI/embedding guide.',
      'WasmVM 零 GC WebAssembly Core 3.0（259/259）、WASI P1/P2/P3 与组件模型运行时：五层执行引擎、Kova 二级 JIT（CoreMark 52,503、Sightglass 11/11）、@linear 安全状态机与 CLI/嵌入指南。',
    ],
    eyebrow: ['WasmVM · Zero-GC WebAssembly Core 3.0 Manual', 'WasmVM · 零 GC WebAssembly Core 3.0 手册'],
    h1: ['5-Tier Execution, @linear Security & WASI', '五层执行引擎、@linear 安全与 WASI 手册'],
    lead: [
      'From 3-address register superinstructions to L0Fast-proved ARM64/AMD64 JITs and Direct-SSA Kova Tier-2 — 82,374/82,374 official spec assertions at 2.67 MiB RSS.',
      '融合三地址寄存器解释器、L0Fast 验证的 ARM64/AMD64 JIT 与直降 SSA Kova 二级优化 JIT：以 2.67 MiB 内存通过 82,374/82,374 官方规范断言。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4],
  })
}

// ============================================================================
// 6. /p9ir/architecture/
// ============================================================================
function p9irArchitecture() {
  const repo = github('p9ir')
  const toc = [
    ['pipeline', 'Modular 6-Arch Architecture', '六架构模块化翻译架构'],
    ['opspec', 'Declarative OpSpec Engine', '声明式 OpSpec 操作数表'],
    ['coverage', '100% Go 1.24–1.27 Coverage', '100% Go 标准库覆盖矩阵'],
    ['proofs', 'Alive2 Z3 & Dual-Impl QF_ABV', 'Alive2 Z3 与双实现等价证明'],
    ['abi-usage', 'ABI Layout, CLI & Library API', 'ABI 布局、CLI 与库集成'],
  ]

  const s0 = `
    ${statsStrip([
      ['297 / 297', 'Go 1.27.4 GOROOT/src .s files (100.0%)', 'Go 1.27.4 标准库 .s 文件 100% 翻译'],
      ['1,159 / 1,159', 'Untouched .s files across Go 1.24–1.27', 'Go 1.24–1.27 四个版本全库无遗漏'],
      ['200 / 200', 'Alive2 64-bit Z3 equivalence proofs', '项 Alive2 64 位 Z3 比特等价证明'],
      ['54 / 54', 'Dual-impl QF_ABV UNSAT (34,536 vectors)', '双实现 QF_ABV UNSAT（34,536 向量零差异）'],
    ])}
    <p>${t(
      '<strong>p9ir</strong> translates Go Plan 9 <code>.s</code> assembly across <strong>6 architectures</strong> (<code>arm64</code>, <code>amd64</code>, <code>386</code>, <code>riscv64</code>, <code>arm</code>, <code>wasm</code>) directly into Kova KIR v0.1 SSA IR on top of Kova’s Ring-2 <code>mod_asm</code> universal parser — zero external assembler, zero C, zero Python, and 38 zero-cost nominal <code>type</code> register/offset/flag IDs preventing cross-arch operand mixups.',
      '<strong>p9ir</strong> 直接构建在 Kova Ring-2 通用汇编解析器 <code>mod_asm</code> 之上，将 <strong>6 大架构</strong>（<code>arm64</code>、<code>amd64</code>、<code>386</code>、<code>riscv64</code>、<code>arm</code>、<code>wasm</code>）的 Go Plan 9 <code>.s</code> 汇编无损翻译为 Kova KIR v0.1 SSA IR：零外部汇编器、零 C/Python，并用 38 个零成本名义 <code>type</code> 防止跨架构操作数混用。'
    )}</p>
    ${diagram(
      'p9ir multi-package 6-architecture Plan 9 assembly → Kova KIR pipeline',
      'p9ir 多包六架构 Plan 9 汇编至 Kova KIR 翻译管线',
      `Go Plan 9 Assembly (.s) — arm64 | amd64 | 386 | riscv64 | arm | wasm
        ▼
  core/ (Shared front-end & single-source metadata)
    ├── preproc.taut         //go:build, #include (textflag/funcdata/go_asm.h), ## pasting
    ├── mod_asm_adapter.taut Thin lossless adapter over kova.mod_asm (D-68 single-source parser)
    ├── opspec.taut          Declarative OpSpec table (OpFamily, width, flags, CpuFeature)
    ├── exclusive.taut       Shared LL/SC exclusive-region rewriter (ARM64, RV64, ARM32)
    ├── abi.taut             Go ABI0 name+off(FP) & ABIInternal frame analysis + DATA/GLOBL blobs
    └── kir_builder.taut     Kova KIR v0.1 SSA emitter + darwin_libc tailcall lowering
        ▼
  arch/{arm64, amd64, riscv64, arm, wasm}/   Isolated per-architecture lowering packages
        ▼
  Kova KIR v0.1 (.kir) ──▶ kova check / kova compile / kova verify-equiv (Z3 QF_BV/QF_ABV)`
    )}`

  const s1 = `
    <p>${t(
      'Every instruction across all 6 targets is described once in <code>core/opspec.taut</code> (<code>OpSpec.lookup(arch, mnemonic)</code>), deriving <code>OpFamily</code>, bit width (<code>8..128</code>), exact condition-flag bitmasks (<code>FL_Z</code>/<code>N</code>/<code>C</code>/<code>V</code>), and required <code>CpuFeature</code> flags (<code>FEAT_ATOMICS</code>, <code>FEAT_AVX2</code>, <code>FEAT_AVX512</code>, <code>FEAT_SVE</code>, <code>FEAT_RVV</code>, <code>FEAT_ZBB</code>). Unsupported future or privileged instructions fail closed with structured <code>Err(P9Error { kind = UnsupportedOp })</code> (exit code <code>2</code>) so frontends like <a href="/gantry/conformance/">Gantry</a> fall back cleanly to <code>*_generic.go</code>.',
      '六大架构的每条指令均在 <code>core/opspec.taut</code> 单点声明，自动推导指令族、位宽（8–128）、标志位掩码（<code>FL_Z/N/C/V</code>）与 ISA 特性集（<code>AVX-512</code>、<code>SVE</code>、<code>RVV</code>、<code>Zbb</code> 等）。遇到未实现或特权指令时失败关闭返回结构化 <code>UnsupportedOp</code>（退出码 <code>2</code>），便于 <a href="/gantry/conformance/">Gantry</a> 无缝回退至纯 Go <code>*_generic.go</code> 实现。'
    )}</p>`

  const s2 = `
    ${table(
      [
        ['Architecture (Go 1.27.4)', '架构（Go 1.27.4）'],
        ['.s Files Translated', '翻译文件数', true],
        ['Unique Mnemonics', '唯一助记符', true],
        ['(op, shape) Formats', '操作数格式', true],
        ['Inst Occurrences', '指令总数', true],
      ],
      [
        ['<code>arm64</code> (NEON, LSE, SVE/SVE2, SHA3, raw <code>WORD</code>)', '71 / 71', '202 / 202', '382 / 382', '16,142'],
        ['<code>amd64</code> (BMI1/2, SSE2–AVX-512, GFNI/VNNI, raw <code>BYTE</code>)', '86 / 86', '260 / 260', '457 / 457', '25,509'],
        ['<code>386</code> (x87 61-op stack, MMX, <code>CMPXCHG8B</code>)', '45 / 45', '120 / 120', '243 / 243', '11,310'],
        ['<code>riscv64</code> (RV64GC, Zbb/Zba, RV64A, RVV 1.0)', '39 / 39', '102 / 102', '175 / 175', '13,676'],
        ['<code>arm</code> (ARMv7 barrel shifter, <code>LDREX/STREX</code>, VFP/MAC)', '41 / 41', '58 / 58', '180 / 180', '6,003'],
        ['<code>wasm</code> (stack machine, structured CF, 14-shape SIMD128)', '15 / 15', '69 / 69', '107 / 107', '1,870'],
        ['Total Go 1.27.4 (100.0%)', '297 / 297', '—', '1,544 / 1,544', '74,510'],
      ],
      ['Per-architecture Go 1.27.4 GOROOT/src .s translation coverage', 'Go 1.27.4 标准库六大架构 .s 全量翻译覆盖']
    )}`

  const s3 = `
    <ul class="doc-list">
      <li>${t('<strong>17,000+ Static Taut Proofs (<code>taut check</code>)</strong>: zero errors across all 31 workspace files plus GOLD-receipt <code>proofs/p9ir_proofs.taut</code> (<code>pack_bits[UInt32]</code> register/flag bijections, ABI0 FP slot non-overlap, <code>DATA</code> index bounds).', '<strong>17,000+ 静态证明（<code>taut check</code>）</strong>：全工作区 31 个文件零报错，叠加 <code>proofs/p9ir_proofs.taut</code> 验证寄存器位编码双射、ABI0 栈槽不重叠与 <code>DATA</code> 索引安全。')}</li>
      <li>${t('<strong>200/200 Alive2 64-Bit Z3 Equivalence Proofs (<code>kova verify-equiv</code>)</strong>: 108 ARM64↔Go/AMD64 (incl. cross-arch raw machine-code theorems <code>ARM64 WORD VEOR3 == AMD64 EVEX VPTERNLOGQ $0x96</code>), 35 RISC-V64, 34 ARM32, and 23 Wasm (incl. <code>Wasm I64Popcnt == AMD64 AVX-512 VPOPCNTQ</code>).', '<strong>200/200 Alive2 64 位 Z3 比特等价证明</strong>：含 108 项 ARM64↔Go/AMD64（涵盖跨架构机器码定理如 <code>ARM64 WORD VEOR3 == AMD64 EVEX VPTERNLOGQ</code>）、35 项 RISC-V64、34 项 ARM32 与 23 项 Wasm。')}</li>
      <li>${t('<strong>54/54 Dual-Implementation <code>QF_ABV</code> UNSAT</strong>: independent cross-check against <code>plan9asm</code> caught 12 real ISA semantic defects (DEF-30/31) and now verifies 54/54 UNSAT across 954 ops × 34,536 vectors with 0 mismatches, complemented by an IEEE-754 NaN/<code>±0.0</code> FP oracle.', '<strong>54/54 双实现 <code>QF_ABV</code> UNSAT</strong>：对照独立 <code>plan9asm</code> 捕获并修复 12 个真实指令语义缺陷（DEF-30/31），现 54/54 全部 UNSAT（954 操作 × 34,536 向量零差异），并辅以 IEEE-754 NaN / <code>±0.0</code> 浮点预言机。')}</li>
    </ul>`

  const s4 = `
    <p>${t(
      '<code>core/abi.taut</code> decodes Go ABI0 <code>name+off(FP)</code> parameter/return frame layouts and ABIInternal register signatures, packing <code>DATA</code>/<code>GLOBL</code> symbols into aligned Kova data sections. Use <code>p9ir</code> either as a standalone CLI or directly as a Taut package dependency:',
      '<code>core/abi.taut</code> 自动解析 Go ABI0 <code>name+off(FP)</code> 参数与返回值栈帧布局及 ABIInternal 寄存器约定，并将 <code>DATA</code>/<code>GLOBL</code> 打包为对齐的 Kova 数据段。既可作为独立 CLI 使用，也可直接作为 Taut 库依赖导入：'
    )}</p>
    ${command(`# Translate any of the 6 targets to Kova KIR and verify equivalence via Z3
./build/p9ir translate examples/verify_equiv/routines_riscv64.s --arch riscv64 --tv -o tv.kir
kova check tv.kir
kova verify-equiv examples/verify_equiv/go_reference.kir tv.kir --fn Compare8 --out eq.smt2 && z3 eq.smt2

# Scan an entire Go GOROOT/src tree for coverage across all 6 architectures
./build/p9ir scan "$(go env GOROOT)/src"`)}
    ${snippet(
      'embed_p9ir.taut',
      `import p9ir

let cfg = p9ir.TranslateConfig.for_arch(p9ir.Arch.Riscv64, "bytealg")
let tr = p9ir.Translator.new(cfg)
match tr.translate_source("compare_riscv64.s", asm_src) {
    Ok(res) => { /* lower res.kir directly through Kova */ }
    Err(err) => {
        if err.is_unsupported_op() {
            // Fall back cleanly to upstream *_generic.go
        }
    }
}`
    )}
    <div class="doc-links">${external(repo + '/blob/main/core/abi.taut', t('Inspect core/abi.taut', '查看 core/abi.taut'))}${external(repo + '/blob/main/core/opspec.taut', t('Inspect core/opspec.taut', '查看 core/opspec.taut'))}${external(repo + '/blob/main/proofs/p9ir_proofs.taut', t('Browse proofs/p9ir_proofs.taut', '浏览 proofs/p9ir_proofs.taut'))}</div>`

  return renderProjectDoc({
    id: 'p9ir',
    slug: 'architecture',
    title: ['p9ir 6-Arch Assembly Translator — p9ir', 'p9ir 六架构汇编翻译器架构 · p9ir'],
    desc: [
      'p9ir 6-architecture Plan 9 assembly to Kova KIR translator: 297/297 (100%) Go 1.27.4 GOROOT/src coverage, OpSpec table, 200 Alive2 Z3 & 54 Dual-Impl QF_ABV UNSAT proofs, ABI layout & CLI.',
      'p9ir 六架构 Plan 9 汇编至 Kova KIR 翻译器：297/297（100%）Go 1.27.4 标准库覆盖、声明式 OpSpec 表、200 项 Alive2 Z3 与 54 项双实现 QF_ABV UNSAT 证明及 ABI/CLI 用法。',
    ],
    eyebrow: ['p9ir · 6-Architecture Plan 9 Assembly Translator', 'p9ir · 六架构 Plan 9 汇编翻译器手册'],
    h1: ['6-Arch Architecture, Coverage & Z3 Proofs', '六架构翻译管线、全库覆盖与等价证明'],
    lead: [
      '100% Pure-Taut Plan 9 .s → Kova KIR v0.1 translator on kova/mod_asm covering arm64, amd64, 386, riscv64, arm, and wasm with 200 Alive2 Z3 & 54 dual-impl QF_ABV equivalence proofs.',
      '基于 kova/mod_asm 的纯 Taut 六架构 Plan 9 汇编翻译器，100% 覆盖 Go 1.24–1.27 标准库 .s 文件，并经 200 项 Alive2 Z3 与 54 项双实现 QF_ABV 等价证明验证。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4],
  })
}

// ============================================================================
// 7. /kit/packages/
// ============================================================================
function kitPackages() {
  const repo = github('kit')
  const toc = [
    ['overview', 'Shared Pure-Taut Foundation', '共享纯 Taut 基础架构'],
    ['packages', 'All 10 Verified Libraries', '十个经验证基础库 API'],
    ['lint-style', 'lint_style (S001–S041)', '统一风格检查 lint_style'],
    ['verify-tools', 'check_pins, verify_lean4 & DocTest', '验证与文档测试 CLI 工具'],
    ['github-action', 'setup-taut-kova GitHub Action', 'setup-taut-kova CI Action'],
  ]

  const s0 = `
    ${statsStrip([
      ['10', 'Verified Pure-Taut foundation libraries', '个经验证的纯 Taut 共享基础库'],
      ['0', 'C, Python, or Rust glue files', '零 C / Python / Rust 胶水代码'],
      ['105', 'Live Lean 4 theorems (64 direct + 41 meta, 0 sorry)', '条 Lean 4 零 sorry 定理（64 直出 + 41 元理论）'],
      ['38 / 38', 'SHA-256 cryptographic source token pins', '个密码学源码词法钉（防静默漂移）'],
    ])}
    <p>${t(
      '<strong>Taut Kit</strong> (<code>taut-lang/taut-kit</code>) provides the single shared Pure-Taut foundation used by <code>taut</code>, <code>kova</code>, <code>p9ir</code>, <code>carve</code>, <code>gantry</code>, <code>pivot</code>, <code>wasmvm</code>, and <code>keel</code>. Pin one commit in <code>taut.toml</code> and import only the libraries your compiler, runtime, or CLI needs.',
      '<strong>Taut Kit</strong>（<code>taut-lang/taut-kit</code>）是贯穿 <code>taut</code>、<code>kova</code>、<code>p9ir</code>、<code>carve</code>、<code>gantry</code>、<code>pivot</code>、<code>wasmvm</code> 与 <code>keel</code> 的统一纯 Taut 基础库。只需在 <code>taut.toml</code> 中锁定一个提交，即可按需导入任意模块。'
    )}</p>
    ${snippet(
      'taut.toml',
      `[dependencies]
taut_kit = { git = "https://github.com/taut-lang/taut-kit.git", rev = "21ed288979ed1df4308ee8a9799205d90d1748f2" }`
    )}`

  const s1 = `
    ${table(
      [
        ['Package', '模块包'],
        ['Role', '核心职责'],
        ['Primary OOP Types & Entry Points', '主要类型与入口 API'],
      ],
      [
        ['<code>kova_kbc</code>', ['Pure zero-OS / zero-FFI <code>.kbc</code> v1 binary SSA IR builder &amp; read-only SSA view', '纯零 OS / 零 FFI 的 <code>.kbc</code> v1 二进制 SSA IR 构建器与只读视图'], '<code>KbcBuilder</code> (<code>.block_insts</code>, <code>.block_param_vids</code>, <code>.branch_descs</code>), <code>KirFuncBuilder</code>, <code>TargetTriple</code>'],
        ['<code>kova_sdk</code>', ['Cross-OS <code>libkova</code> dynamic FFI loader, W^X JIT publisher &amp; <code>kova_kbc</code> facade', '跨平台 <code>libkova</code> 动态 FFI、W^X JIT 发布与 <code>kova_kbc</code> 门面'], '<code>pub import kova_kbc.*</code>, <code>LibKova</code>, <code>KjitCompiledBlob</code> (<code>.publish_exec</code>), <code>TieredJitScheduler</code>'],
        ['<code>diag</code>', ['Multi-label source diagnostics, terminal rendering, SARIF v2.1.0 &amp; LSP JSON', '多标签源码诊断、彩色渲染、SARIF v2.1.0 与 LSP 输出'], '<code>SourceMap</code>, <code>FileId</code>, <code>Span</code>, <code>Diagnostic</code> (<code>.to_lsp_json</code>), <code>SarifReport</code>'],
        ['<code>verifykit</code>', ['Marmot token pins, compiler-native <code>verify-proofs</code>, Lean 4 + Lake auditor &amp; D-53 receipts', '源码词法钉、Lean 4 + Lake 审计器与严格分层 D-53 验证收据'], '<code>PinManifest</code>, <code>NativePinAuditConfig</code>, <code>Lean4AuditConfig</code>, <code>VerificationReceipt</code>'],
        ['<code>testkit</code>', ['E2E, differential &amp; Pure-Taut Markdown/comment DocTest runner', 'E2E、差分测试与 Markdown/注释文档测试执行器'], '<code>TestRunner</code>, <code>TestCase</code>, <code>first_diff_line</code>, <code>DocTestRunner</code>, <code>DocTestBlock</code>'],
        ['<code>benchkit</code>', ['Benchmark harness, FNV-1a checksums, Markdown tables &amp; JSON metrics', '基准测量、FNV-1a 校验和、Markdown 表格与指标 JSON 导出'], '<code>BenchSample</code>, <code>BenchStats</code>, <code>MetricsReport</code>, <code>fnv1a_64_hex</code>'],
        ['<code>coro_kit</code>', ['Verified 4-stage stackless coroutine MIR callgraph &amp; disjoint frame packer', '经形式化验证的四阶段无栈协程调用图与帧打包器'], '<code>CallGraph</code>, <code>CoroMirFn</code> (<code>.pack_frame</code>, <code>.compile_frame</code>), <code>kernels.taut</code>'],
        ['<code>cli_kit</code>', ['Declarative subcommand/flag CLI parser (<code>std.os.args.argv</code>) &amp; tables', '声明式子命令与标志解析器、进度条与终端表格'], '<code>CliApp</code>, <code>Command</code>, <code>FlagSpec</code>, <code>ParsedArgs</code>, <code>Table</code>, <code>ProgressBar</code>'],
        ['<code>lsp_kit</code>', ['Reusable LSP 3.17 JSON-RPC 2.0 transport, incremental VFS &amp; proof goals', '可复用 LSP 3.17 JSON-RPC 2.0 服务端骨架与增量 VFS'], '<code>JsonRpcCodec</code>, <code>JsonRpcStream</code>, <code>DocumentStore</code>, <code>Hover</code>, <code>SemanticToken</code>'],
        ['<code>fmt_lint</code>', ['Wadler-Lindig pretty printer, declarative lint/auto-fix engine &amp; OOP style guard', 'Wadler-Lindig 排版器、声明式 Lint/自动修复与 OOP 风格检查'], '<code>Doc</code>, <code>LintRule</code>, <code>TextEdit</code>, <code>FixEngine</code>, <code>OopStyleLinter</code>'],
      ],
      ['Complete inventory of all 10 verified Pure-Taut libraries in taut-kit', 'taut-kit 全部 10 个经验证纯 Taut 基础库清单一览']
    )}
    ${snippet(
      'kit_example.taut',
      `import taut_kit.diag
import taut_kit.verifykit
import taut_kit.kova_sdk

pub fn main() Int {
    // 1. Multi-label diagnostic rendering
    var sm = diag.SourceMap.new()
    let fid = sm.add_file("app.taut", "fn f(x Int) Int { x + 1 }\\n")
    let d = diag.Diagnostic.error("E0402", "postcondition check failed")
        .with_label(diag.Label.primary(diag.Span.new(fid, 18, 23), "overflow risk"))
    print(d.render(sm, false))

    // 2. Strict D-53 non-conflating verification receipt
    let receipt = verifykit.VerificationReceipt.new("demo", "0.1.0", "HEAD")
        .with_layers(42, 3, 0, 34, 40, 33, 0)
    assert receipt.is_clean()

    // 3. Typed Kova KIR builder via kova_sdk (re-exporting pure kova_kbc)
    var fb = kova_sdk.KirFuncBuilder.new("id", [kova_sdk.KirType.I64], kova_sdk.KirType.I64)
    fb.emit_ret(fb.param(0))
    print(fb.render())
    0
}`
    )}`

  const s2 = `
    <p>${t(
      '<code>tools/lint_style</code> enforces the unified ecosystem style specification (<code>D-77</code>, rules <code>S001</code>–<code>S041</code>) across every Taut repository, with safe disjoint auto-fixes (<code>--fix</code>) and GitHub Code Scanning <code>--sarif</code> output:',
      '<code>tools/lint_style</code> 在全生态仓库强制推行统一代码风格规范（<code>D-77</code>，规则 <code>S001</code>–<code>S041</code>），支持无重叠安全自动修复（<code>--fix</code>）与 GitHub 代码扫描 <code>--sarif</code> 输出：'
    )}</p>
    ${table(
      [
        ['Rule ID', '规则编号'],
        ['Enforcement Scope', '规范要求'],
      ],
      [
        ['<code>S001</code> · <code>S003</code>', ['Prefer suffixed numeric literals over literal <code>.as(T)</code> casts, and <code>x.wrapping_as(T)</code> over single-expression wrapping blocks', '优先使用带类型后缀的数字字面量与 <code>x.wrapping_as(T)</code>']],
        ['<code>S004</code>', ['Block hard-retired legacy syntax (<code>E0452</code>–<code>E0454</code>: old distinct attribute, prefix await, infix cast) and flag deprecated procedural layout builtins (<code>W0455</code> → <code>T.type.{size,align,offset_of,name}</code>)', '禁止已废弃旧语法（<code>E0452</code>–<code>E0454</code>），推动迁移至 <code>T.type.{size,align,offset_of,name}</code>（<code>W0455</code>）']],
        ['<code>S010</code> · <code>S011</code> · <code>S012</code>', ['Idiomatic <code>??</code> coalescing, <code>x.match(A | B | C)</code> pattern matching, and <code>?</code> try-propagation', '推荐地道 <code>??</code> 空合并、<code>x.match(...)</code> 与 <code>?</code> 错误传播']],
        ['<code>S020</code> · <code>S040</code> · <code>S041</code>', ['Error on OOP procedural mirrors (<code>OopStyleLinter</code>), compiler-delegated <code>W0451</code> checks, and retired CLI flags / legacy induction attributes', '严禁 OOP 过程式镜像函数，拦截已退役编译器选项与旧属性']],
      ],
      ['Ecosystem style governance rules enforced by lint_style', 'lint_style 执行的生态统一风格规则']
    )}
    ${command(`# Build and run lint_style across any Taut workspace
taut build tools/lint_style/main.taut --backend kova --opt O2 -o build/lint_style
./build/lint_style --list-rules
./build/lint_style --fix --sarif src/ > lint.sarif`)}`

  const s3 = `
    <p>${t(
      'Every verification and quality gate tool in <code>taut-kit/tools/</code> is Pure Taut and reusable across downstream repositories:',
      '<code>taut-kit/tools/</code> 中的全部验证与质量门禁工具均为纯 Taut 编写，可在任意下游仓库直接复用：'
    )}</p>
    ${command(`# Cryptographic token-stream pins + tamper self-test
taut build tools/check_pins/main.taut --backend kova --opt O2 -o build/check_pins
./build/check_pins --self-test

# Direct-production Lean 4 export + Lake build + axiom allowlist audit
taut build tools/verify_lean4/main.taut --backend kova --opt O2 -o build/verify_lean4
./build/verify_lean4

# Extract & execute Markdown/comment DocTests (including compile_fail controls)
taut build tools/doctest/main.taut --backend kova --opt O2 -o build/doctest
./build/doctest`)}`

  const s4 = `
    <p>${t(
      'Downstream projects share one canonical composite GitHub Action at <code>taut-lang/taut-kit/.github/actions/setup-taut-kova</code> supporting macOS (arm64/x64), Linux (x86_64/arm64), and Windows (x86_64/arm64):',
      '所有生态仓库共享一个标准组合 GitHub Action：<code>taut-lang/taut-kit/.github/actions/setup-taut-kova</code>，覆盖 macOS（arm64/x64）、Linux（x86_64/arm64）与 Windows（x86_64/arm64）：'
    )}</p>
    <ul class="doc-list">
      <li>${t('<strong>Decoupled Cache Keys</strong>: separate <code>actions/cache</code> keys for Taut and Kova so Kova commits never trigger a Rust Taut rebuild.', '<strong>解耦缓存键</strong>：Taut 与 Kova 独立缓存键，Kova 提交绝不触发 Rust Taut 重编。')}</li>
      <li>${t('<strong>~5 s SHA-256 Rolling Nightly Fast-Path</strong>: verifies archives against <code>SHA256SUMS.txt</code> (with optional <code>require-libkova: true</code>) and falls back cleanly to Cargo-cached <code>--no-default-features --locked</code> source builds.', '<strong>约 5 秒 SHA-256 校验预编译快路径</strong>：自动核对 <code>SHA256SUMS.txt</code>，可选要求 <code>libkova</code>，缺失时平滑回退至源码构建。')}</li>
      <li>${t('<strong>Optional Cached Lean 4 (<code>v4.36.0</code>)</strong>: set <code>install-lean: true</code> to provision cached <code>elan</code>/<code>lake</code> and export <code>TAUT_STD_DIR</code>, <code>KOVA_BIN</code>, <code>KOVA_LIBKOVA</code>, and project-specific env aliases automatically.', '<strong>可选缓存 Lean 4（<code>v4.36.0</code>）</strong>：开启 <code>install-lean: true</code> 即可自动就绪 <code>elan</code>/<code>lake</code> 并导出统一环境变量。')}</li>
    </ul>
    ${snippet(
      '.github/workflows/ci.yml',
      `steps:
  - uses: actions/checkout@v4
  - uses: taut-lang/taut-kit/.github/actions/setup-taut-kova@main
    with:
      require-libkova: 'true'
      install-lean: 'true'
      lean-version: 'leanprover/lean4:v4.36.0'
      libkova-env-var: 'MYPROJ_LIBKOVA'`
    )}
    <div class="doc-links">${external(repo, t('Browse taut-kit on GitHub', '在 GitHub 浏览 taut-kit'))}${external(repo + '/tree/main/kova_kbc', t('Inspect kova_kbc/', '查看 kova_kbc/'))}${external(repo + '/blob/main/.github/actions/setup-taut-kova/action.yml', t('Inspect setup-taut-kova action.yml', '查看 setup-taut-kova 配置'))}</div>`

  return renderProjectDoc({
    id: 'kit',
    slug: 'packages',
    title: ['Taut Kit Packages, Linter & CI Action — Taut Kit', 'Taut Kit 十个基础库、风格检查与 CI Action · Taut Kit'],
    desc: [
      'Complete bilingual API & usage guide for all 10 verified Pure-Taut libraries in taut-kit (kova_kbc, kova_sdk, diag, verifykit, testkit, benchkit, coro_kit, cli_kit, lsp_kit, fmt_lint), lint_style S001-S041, check_pins, verify_lean4, and setup-taut-kova.',
      'taut-kit 全部 10 个纯 Taut 基础库（kova_kbc、kova_sdk、diag、verifykit、testkit、benchkit、coro_kit、cli_kit、lsp_kit、fmt_lint）、lint_style S001–S041、验证工具与 setup-taut-kova GitHub Action 完整手册。',
    ],
    eyebrow: ['Taut Kit · Shared Ecosystem Foundation Manual', 'Taut Kit · 生态共享基础库手册'],
    h1: ['All 10 Verified Libraries, Style Linter & CI', '十个经验证基础库、风格检查与 CI Action'],
    lead: [
      'One taut.toml dependency delivers 10 zero-glue Pure-Taut packages (including zero-OS kova_kbc and cross-OS kova_sdk), S001–S041 style linting, cryptographic source pins, and setup-taut-kova.',
      '一条 taut.toml 依赖即可获得 10 个零胶水纯 Taut 模块（含纯零 OS kova_kbc 与跨平台 kova_sdk）、S001–S041 风格检查器、密码学源码钉与 setup-taut-kova。',
    ],
    toc,
    sectionsHtml: [s0, s1, s2, s3, s4],
  })
}

export const PROJECT_DOC_ROUTES = [
  ['keel/architecture/index.html', keelArchitecture],
  ['carve/conformance/index.html', carveConformance],
  ['gantry/conformance/index.html', gantryConformance],
  ['pivot/conformance/index.html', pivotConformance],
  ['wasmvm/architecture/index.html', wasmvmArchitecture],
  ['p9ir/architecture/index.html', p9irArchitecture],
  ['kit/packages/index.html', kitPackages],
]
