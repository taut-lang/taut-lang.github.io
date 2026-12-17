# Taut-Lang 网站构建与维护（`next/`）

在仓库根目录运行 `./next/preview.sh`（或在本目录运行 `./preview.sh`），打开 [本机预览](http://127.0.0.1:4317/)。需要 Node.js 20+ 和 Python 3，无需安装 npm 包。可用 `PORT=4318 ./preview.sh` 换端口。

**`next/` 是 `taut-lang.github.io` 唯一的网站源码目录。** 每次构建写入仓库之外的临时目录（例如 `/tmp/taut-portal-out`），切勿将构建产物或任何 `.wasm` 二进制提交到 Git（`H12`）。

## 更新数据

九个项目各有一份 `data/<项目名>.json`。例如，编辑 [data/taut.json](data/taut.json)，保存后刷新 [Taut 基准测试](http://127.0.0.1:4317/taut/#benchmarks) 即可。预览服务直接读取这些文件。静态站点也可以单独替换同路径的 JSON。

- `revision` 和 `path` 分别填写原始报告所在的完整 Git 提交哈希和仓库内路径。更换报告时同步更新测试条件和结论。
- `title`、`method`、`note`、`firstColumn` 按 `["English", "中文"]` 顺序填写。`columns` 是首列之后的列名。
- `rows` 每行以唯一行名开头，后续单元格与 `columns` 一一对应。行名和列名可以用双语数组，或直接写两种语言共用的名称。数值写成数字，单位单独填在 `unit`。无统一单位的表格用空字符串，单元格也可填文本，见 [Kit 模块索引](data/kit.json)。

构建时会把表格快照写入 HTML。浏览器加载页面后用 [report.mjs](assets/report.mjs) 校验新数据并刷新表格。禁用 JavaScript、读取失败或数据格式有误时保留快照。重新构建可以同步快照。

[data/releases.json](data/releases.json) 控制 Taut、Kova 版本及 Kit 依赖的提交哈希。版本号会写入安装命令和 CI 下载地址，改完需要重启预览或重新构建。修改模板、文案和样式也需要重启预览。

## 生成与验证静态文件

```sh
rm -rf /tmp/taut-portal-out
node next/build.mjs /tmp/taut-portal-out
node next/verify.mjs /tmp/taut-portal-out
```

也可将 `TAUT_WASM=/path/to/taut_playground.wasm` 传给 `node next/build.mjs`，或传 `TAUT_WASM=""` 验证远程 Wasm 回退路径。请始终将输出放在仓库之外。

- `src/projects.mjs` 集中维护项目简介、仓库名、安装步骤和预期结果。
- `src/handbook.mjs` 维护各项目的双语说明、示例、验证方法和应用场景。项目顶部和页头菜单共用 `docs` 列表，每项依次填写英文名、中文名、路径，可选填手机上的英文简称。
- `src/pages.mjs` 生成首页、九个项目页、`/taut/playground/`、`/taut/verification/`、`404.html` 及全部旧根路径跳转页（`/playground/`、`/ai-demo/`、`/guide/`、`/docs/`、`/cookbook/`、`/spec/`、`/stdlib/`、`/syntax/`、`/references/`、`/charts/`）。
- `src/stack.mjs` 和 `src/icons.mjs` 绘制分层示意图和标记。Geist 和 IBM Plex Mono 的许可见 `assets/geist-LICENSE.txt` 和 `assets/plex-LICENSE.txt`。
- Playground 优先使用 `TAUT_WASM` 指向的纯 Taut Wasm32 模块（`taut-playground-pure`，0 导入，Perceus `live_objects == 0`），其次是同一工作区的 `../../taut/site/playground/taut_playground.wasm`；两者都未提供时，浏览器按需加载线上模块。源码只传给当前浏览器的 Worker。
- 若 PATH 中有 Kova，构建会将 `add.kir` 编译为 `add.wasm`，供 Kova 和 WasmVM 页内试算。执行引擎是浏览器自身。缺少 Kova 时，这两个页面仍提供命令行示例。
- `verify.mjs` 检查所有页面、`404.html`、10 个旧路径跳转、D-53 `metrics.schema.json`、站内链接、锚点、零 Git `.wasm` 追踪与本地示例；构建包含本地纯 Taut Wasm 时，还会通过网页使用的 Worker 接口检查 14 个预设的静态验证、SSA MIR、格式化与 `live_objects == 0`。

## 维护形式化验证页

[/taut/verification/](http://127.0.0.1:4317/taut/verification/) 的源码在 `samples/`。双语内容、对照版本和 Playground 预设由 `src/guide.mjs` 维护。L0/L1 试错区接入浏览器里的真实纯 Taut Wasm32 编译器；L2 并发模型检查与 L3 Lean 4 证明提供可下载源码与本地 CLI 复现命令。

本地安装 Taut、Z3 和 Lean 4 后，运行 `node next/verify.mjs /tmp/taut-portal-out --native` 可检查所有正确版和故意出错的版本，并比对批量扣票 `batch.taut` 的收据、导出命题和 Lean 4 证明。更新 `samples/batch.taut` 后，在临时目录生成新证据并检查，通过后再替换 `data/verification/` 下的同名文件并重新构建。

```sh
proofs=$(mktemp -d)
(cd next/samples && taut check batch.taut --mir-verify --export-lean4 "$proofs" --receipt-out "$proofs/batch.json")
taut receipt inspect "$proofs/batch.json"
taut verify-proofs "$proofs" --solver lean4
echo "$proofs"
```
