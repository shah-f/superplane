export type MarkdownViewBlock = {
  kind: 'markdown' | 'mermaid' | 'node-mention';
  value: string;
};

const NODE_MENTION = /@node\(([a-zA-Z0-9_-]+)\)/g;
const MERMAID_FENCE = /```mermaid\n([\s\S]*?)```/g;

export function extractMarkdownViewBlocks(markdown: string): MarkdownViewBlock[] {
  const blocks: MarkdownViewBlock[] = [];
  let cursor = 0;

  for (const match of markdown.matchAll(MERMAID_FENCE)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      blocks.push(...extractTextBlocks(markdown.slice(cursor, start)));
    }
    blocks.push({ kind: 'mermaid', value: match[1].trim() });
    cursor = start + match[0].length;
  }

  if (cursor < markdown.length) {
    blocks.push(...extractTextBlocks(markdown.slice(cursor)));
  }

  return blocks.filter((block) => block.value.length > 0);
}

function extractTextBlocks(text: string): MarkdownViewBlock[] {
  const blocks: MarkdownViewBlock[] = [];
  let cursor = 0;

  for (const match of text.matchAll(NODE_MENTION)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      blocks.push({ kind: 'markdown', value: text.slice(cursor, start).trim() });
    }
    blocks.push({ kind: 'node-mention', value: match[1] });
    cursor = start + match[0].length;
  }

  if (cursor < text.length) {
    blocks.push({ kind: 'markdown', value: text.slice(cursor).trim() });
  }

  return blocks;
}
