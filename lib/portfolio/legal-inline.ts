/**
 * Minimal, dependency-free inline formatter shared by the static Next.js legal
 * pages (/privacy, /tos) and the CRT console Legal browser app.
 *
 * Supports only the four inline constructs used in legal copy:
 *   - **bold**
 *   - *italic*
 *   - `inline code`
 *   - [label](href)
 */

export type InlineToken =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "italic"; value: string }
  | { type: "code"; value: string }
  | { type: "link"; label: string; href: string }

const INLINE_PATTERN =
  /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g

export function parseInlineTokens(input: string): InlineToken[] {
  if (!input) return []
  const parts = input.split(INLINE_PATTERN)
  const tokens: InlineToken[] = []

  for (const part of parts) {
    if (!part) continue
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      tokens.push({ type: "bold", value: part.slice(2, -2) })
    } else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      tokens.push({ type: "italic", value: part.slice(1, -1) })
    } else if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      tokens.push({ type: "code", value: part.slice(1, -1) })
    } else if (part.startsWith("[") && part.endsWith(")")) {
      const splitIdx = part.indexOf("](")
      if (splitIdx !== -1) {
        const label = part.slice(1, splitIdx)
        const href = part.slice(splitIdx + 2, -1)
        tokens.push({ type: "link", label, href })
        continue
      }
      tokens.push({ type: "text", value: part })
    } else {
      tokens.push({ type: "text", value: part })
    }
  }

  return tokens
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export interface HtmlLinkOptions {
  resolveLink?: (href: string, label: string) => string | null
}

export function renderInlineHtml(input: string, opts?: HtmlLinkOptions): string {
  return parseInlineTokens(input)
    .map((token) => {
      switch (token.type) {
        case "text":
          return escapeHtml(token.value)
        case "bold":
          return `<b>${escapeHtml(token.value)}</b>`
        case "italic":
          return `<i>${escapeHtml(token.value)}</i>`
        case "code":
          return `<code>${escapeHtml(token.value)}</code>`
        case "link": {
          const custom = opts?.resolveLink?.(token.href, token.label)
          if (custom !== null && custom !== undefined) return custom
          return `<a href="${escapeHtml(token.href)}">${escapeHtml(token.label)}</a>`
        }
      }
    })
    .join("")
}
