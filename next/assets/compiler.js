// Keep user programs off the UI thread. Only one request fetches the Wasm
// compiler module; all source stays local in the browser worker.
// Supports the Pure-Taut Wasm32 Playground ABI (v0.7.0+, 0 imports, live_objects == 0)
// and falls back cleanly if a legacy Rust Wasm ABI module is loaded.
let engine
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8')

async function instantiate(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Wasm HTTP ' + response.status)
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), {})
  const ex = instance.exports
  if ((ex.playground_check_json || ex.playground_exec_json) && typeof ex.main === 'function') {
    ex.main()
  }
  return ex
}

function writeText(ex, str) {
  const raw = encoder.encode(String(str))
  if (ex.taut_wasm_alloc_text_obj) {
    const h = ex.taut_wasm_alloc_text_obj(raw.length)
    const ptr = ex.taut_wasm_text_ptr(h)
    new Uint8Array(ex.memory.buffer, ptr, raw.length).set(raw)
    return h
  }
  const ptr = ex.taut_wasm_alloc_bytes(raw.length)
  new Uint8Array(ex.memory.buffer, ptr, raw.length).set(raw)
  return ex.taut_wasm_text_from_mem(ptr, raw.length)
}

function readText(ex, handle) {
  const ptr = ex.taut_wasm_text_ptr(handle)
  const len = ex.taut_wasm_text_len(handle)
  return decoder.decode(new Uint8Array(ex.memory.buffer, ptr, len))
}

function executePure(ex, request) {
  const action = request.action || 'check'
  const source = request.source ?? ''
  let inHandle = 0n
  let outHandle = 0n
  try {
    if (action === 'info' && ex.playground_info_json) {
      outHandle = ex.playground_info_json()
    } else if (action === 'check' && ex.playground_check_json) {
      inHandle = writeText(ex, source)
      outHandle = ex.playground_check_json(inHandle, 0n)
    } else if (action === 'format' && ex.playground_format_json) {
      inHandle = writeText(ex, source)
      outHandle = ex.playground_format_json(inHandle)
    } else if (action === 'mir' && ex.playground_mir_json) {
      inHandle = writeText(ex, source)
      outHandle = ex.playground_mir_json(inHandle)
    } else if (ex.playground_exec_json) {
      inHandle = writeText(ex, JSON.stringify({ action, source }))
      outHandle = ex.playground_exec_json(inHandle)
    } else {
      throw new Error('Pure-Taut Wasm32 playground exports missing')
    }
    return JSON.parse(readText(ex, outHandle))
  } finally {
    if (outHandle && ex.taut_wasm_rc_dec) ex.taut_wasm_rc_dec(outHandle)
    if (inHandle && ex.taut_wasm_rc_dec) ex.taut_wasm_rc_dec(inHandle)
  }
}

function executeLegacy(ex, request) {
  const { memory, taut_wasm_alloc: alloc, taut_wasm_free: free, taut_wasm_exec: exec } = ex
  const data = encoder.encode(JSON.stringify(request))
  const source = alloc(data.length)
  const result = alloc(8)
  if (!source || !result) throw new Error('Wasm allocation failed')
  new Uint8Array(memory.buffer, source, data.length).set(data)
  const status = exec(source, data.length, result, result + 4)
  free(source, data.length)
  const slots = new DataView(memory.buffer, result, 8)
  const ptr = slots.getUint32(0, true),
    len = slots.getUint32(4, true)
  free(result, 8)
  if (status !== 0) throw new Error('Compiler status ' + status)
  const json = decoder.decode(new Uint8Array(memory.buffer, ptr, len))
  free(ptr, len)
  return JSON.parse(json)
}

self.onmessage = async ({ data }) => {
  try {
    engine ??= await instantiate(data.url)
    const start = performance.now()
    const isPure = Boolean(engine.playground_check_json || engine.playground_exec_json)
    const action = isPure && data.action === 'run' ? 'check' : data.action || 'check'
    const response = isPure
      ? executePure(engine, { source: data.source, action })
      : executeLegacy(engine, { source: data.source, action })
    if (isPure && engine.taut_wasm_live_objects) {
      response.live_objects = Number(engine.taut_wasm_live_objects())
    }
    self.postMessage({
      ...response,
      engine_abi: isPure ? 'pure' : 'legacy',
      ms: Math.round((performance.now() - start) * 10) / 10,
    })
  } catch (error) {
    self.postMessage({ failure: engine ? 'execution' : 'connection', error: error.message })
  }
}
