/**
 * Pulling a model's answer out of its reply: the fenced block in the format's language, else the
 * largest fenced block, else (JSON only) the outermost object in the text.
 */

const FENCE = /```([a-zA-Z0-9_-]*)[^\n]*\n([\s\S]*?)```/g;

export function fencedBlocks(text) {
  const blocks = [];
  for (const match of text.matchAll(FENCE))
    blocks.push({ language: match[1].toLowerCase(), body: match[2] });
  // An answer cut off before its closing fence.
  const open = /```([a-zA-Z0-9_-]*)[^\n]*\n((?:(?!```)[\s\S])*)$/.exec(text);
  if (open && (text.match(/```/g) ?? []).length % 2 === 1) {
    blocks.push({ language: open[1].toLowerCase(), body: open[2], unterminated: true });
  }
  return blocks;
}

const LANGUAGES = {
  three: ['js', 'javascript', 'mjs', 'ts', 'typescript', 'jsx'],
  parts: ['json', 'jsonc', 'json5'],
  obj: ['obj', 'wavefront', 'text', 'txt', ''],
};

/** Whether a reply is the model declining another round because the model is right. */
export function saysDone(text) {
  const stripped = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  return fencedBlocks(stripped).length === 0 && /^\**\s*DONE\b/i.test(stripped);
}

/**
 * @returns {{ source: string, notes: string[] } | { error: string }}
 */
export function extractAnswer(text, format) {
  const reply = text.replace(/<think>[\s\S]*?<\/think>/g, '');
  const blocks = fencedBlocks(reply);
  const wanted = LANGUAGES[format] ?? [];
  const notes = [];
  const ofLanguage = blocks.filter((b) => wanted.includes(b.language));
  const pool = ofLanguage.length ? ofLanguage : blocks;
  if (pool.length > 0) {
    const chosen = pool.reduce((best, b) => (b.body.length > best.body.length ? b : best));
    if (chosen.unterminated)
      notes.push('the code block was not closed; the reply may have been cut off');
    if (pool.length > 1) notes.push(`${pool.length} code blocks; used the longest`);
    return { source: chosen.body, notes };
  }
  if (format === 'parts') {
    const start = reply.indexOf('{');
    const end = reply.lastIndexOf('}');
    if (start >= 0 && end > start)
      return {
        source: reply.slice(start, end + 1),
        notes: ['no code block; used the JSON object in the reply'],
      };
  }
  if (format === 'obj' && /^\s*v\s+-?\d/m.test(reply))
    return { source: reply, notes: ['no code block; read the reply as OBJ'] };
  if (format === 'three' && /function\s+build\s*\(/.test(reply))
    return { source: reply, notes: ['no code block; read the reply as code'] };
  return {
    error: `No ${format === 'three' ? 'JavaScript' : format === 'parts' ? 'JSON' : 'OBJ'} code block in the reply.`,
  };
}

/**
 * Where JSON stops being valid, and why. Node's own messages no longer carry a position, and a
 * model fixing a long document needs the line.
 */
export function locateJsonError(text) {
  let i = 0;
  const fail = (why) => {
    throw Object.assign(new Error(why), { position: i });
  };
  const space = () => {
    while (i < text.length && /\s/.test(text[i])) i += 1;
  };
  const literal = (word) => {
    if (text.startsWith(word, i)) i += word.length;
    else fail(`expected a value, found ${JSON.stringify(text.slice(i, i + 12) || 'the end')}`);
  };
  const string = () => {
    i += 1;
    while (i < text.length && text[i] !== '"') {
      if (text[i] === '\\') i += 1;
      else if (text[i] === '\n') fail('a line break inside a string');
      i += 1;
    }
    if (i >= text.length) fail('a string that never ends');
    i += 1;
  };
  const value = () => {
    space();
    const ch = text[i];
    if (ch === '{') {
      i += 1;
      space();
      if (text[i] === '}') {
        i += 1;
        return;
      }
      for (;;) {
        space();
        if (text[i] !== '"') fail(text[i] === '}' ? 'a comma before }' : 'expected a quoted key');
        string();
        space();
        if (text[i] !== ':') fail('expected : after a key');
        i += 1;
        value();
        space();
        if (text[i] === ',') {
          i += 1;
          continue;
        }
        if (text[i] === '}') {
          i += 1;
          return;
        }
        fail(
          i >= text.length
            ? 'the document ends inside an object (missing })'
            : 'expected , or } between fields',
        );
      }
    } else if (ch === '[') {
      i += 1;
      space();
      if (text[i] === ']') {
        i += 1;
        return;
      }
      for (;;) {
        value();
        space();
        if (text[i] === ',') {
          i += 1;
          space();
          if (text[i] === ']') fail('a comma before ]');
          continue;
        }
        if (text[i] === ']') {
          i += 1;
          return;
        }
        fail(
          i >= text.length
            ? 'the document ends inside a list (missing ])'
            : 'expected , or ] between items',
        );
      }
    } else if (ch === '"') {
      string();
    } else if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
      if (!match) fail('a malformed number');
      i += match[0].length;
    } else if (ch === 't') literal('true');
    else if (ch === 'f') literal('false');
    else if (ch === 'n') literal('null');
    else fail(i >= text.length ? 'the document ends early' : `unexpected ${JSON.stringify(ch)}`);
  };
  try {
    value();
    space();
    if (i < text.length) fail('extra text after the document');
    return null;
  } catch (error) {
    return { position: error.position ?? i, why: error.message };
  }
}

/** JSON.parse with the line and column of a syntax error. */
export function parseJsonWithPosition(source) {
  try {
    return { value: JSON.parse(source) };
  } catch (error) {
    const located = locateJsonError(source);
    if (located) {
      const before = source.slice(0, located.position);
      const line = before.split('\n').length;
      const column = located.position - before.lastIndexOf('\n');
      return { error: `Not valid JSON at line ${line}, column ${column}: ${located.why}.` };
    }
    return { error: `Not valid JSON: ${error instanceof Error ? error.message : String(error)}` };
  }
}
