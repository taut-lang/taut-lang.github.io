export function escapeText(raw) {
  return raw.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Use the same tokenizer on the static project samples and in the live editor.
const tokens = /\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'[^'\n]*'|\b(?:0x[\da-fA-F]+|\d+)\b|\b[A-Za-z_]\w*\b/g
const keywords = new Set(
  'pub fn type alias where pure enum if else return let var record match requires ensures import module ret package go func make int void for in range def impl while invariant decreases ghost true false assert inout wrapping comptime trait'.split(
    ' '
  )
)
export function highlight(code) {
  let at = 0,
    html = ''
  for (const { index, 0: text } of code.matchAll(tokens)) {
    html += escapeText(code.slice(at, index))
    const kind = text.startsWith('//')
      ? 'comment'
      : /^["']/.test(text)
        ? 'string'
        : /^\d/.test(text)
          ? 'number'
          : keywords.has(text)
            ? 'key'
            : /^[A-Z]/.test(text)
              ? 'type'
              : code[index + text.length] === '('
                ? 'fn'
                : ''
    html += kind ? `<span class="tok-${kind}">${escapeText(text)}</span>` : escapeText(text)
    at = index + text.length
  }
  return html + escapeText(code.slice(at))
}
