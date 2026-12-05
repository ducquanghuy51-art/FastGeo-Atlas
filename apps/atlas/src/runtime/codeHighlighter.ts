export interface CodeToken {
  type: 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'identifier';
  value: string;
}

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'new',
  'async',
  'await',
  'try',
  'catch',
  'throw',
  'true',
  'false',
  'null',
  'undefined',
  'type',
  'interface',
]);

const TOKEN_RX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b)/g;

export function tokenizeJsCode(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_RX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'plain', value: code.slice(lastIndex, idx) });
    }
    const text = match[0];
    if (text.startsWith('//') || text.startsWith('/*')) {
      tokens.push({ type: 'comment', value: text });
    } else if (text.startsWith("'") || text.startsWith('"') || text.startsWith('`')) {
      tokens.push({ type: 'string', value: text });
    } else if (/^\d/.test(text)) {
      tokens.push({ type: 'number', value: text });
    } else if (KEYWORDS.has(text)) {
      tokens.push({ type: 'keyword', value: text });
    } else {
      tokens.push({ type: 'identifier', value: text });
    }
    lastIndex = idx + text.length;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIndex) });
  }

  return tokens;
}
