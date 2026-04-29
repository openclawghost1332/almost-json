const SMART_QUOTES = /[“”‘’]/g;
const TRAILING_COMMAS = /,\s*([}\]])/g;

function normalizeSmartQuotes(input) {
  return input.replace(SMART_QUOTES, (char) => {
    if (char === '“' || char === '”') return '"';
    return "'";
  });
}

function stripComments(input) {
  let output = '';
  let removedLineComments = false;
  let removedBlockComments = false;
  let quote = null;
  let escaped = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];

    if (quote) {
      output += char;
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      output += char;
      continue;
    }

    if (char === '/' && next === '/') {
      removedLineComments = true;
      index += 2;
      while (index < input.length && input[index] !== '\n' && input[index] !== '\r') {
        index += 1;
      }
      if (index < input.length) {
        output += input[index];
      }
      continue;
    }

    if (char === '/' && next === '*') {
      removedBlockComments = true;
      index += 2;
      while (index < input.length && !(input[index] === '*' && input[index + 1] === '/')) {
        index += 1;
      }
      if (index < input.length) {
        index += 1;
      }
      continue;
    }

    output += char;
  }

  return {
    output,
    removedLineComments,
    removedBlockComments
  };
}

function toJsonDoubleQuotedString(value) {
  return JSON.stringify(value.replace(/\\'/g, "'"));
}

function quoteBareObjectKeys(input) {
  let output = '';
  let quote = null;
  let escaped = false;
  let quoted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];

    if (quote) {
      output += char;
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      output += char;
      continue;
    }

    if (char === '{' || char === ',') {
      output += char;

      let lookahead = index + 1;
      while (lookahead < input.length && /\s/.test(input[lookahead])) {
        output += input[lookahead];
        lookahead += 1;
      }

      if (/[A-Za-z_$]/.test(input[lookahead] ?? '')) {
        let keyEnd = lookahead + 1;
        while (keyEnd < input.length && /[\w$-]/.test(input[keyEnd])) {
          keyEnd += 1;
        }

        let colonIndex = keyEnd;
        while (colonIndex < input.length && /\s/.test(input[colonIndex])) {
          colonIndex += 1;
        }

        if (input[colonIndex] === ':') {
          output += `"${input.slice(lookahead, keyEnd)}"`;
          output += input.slice(keyEnd, colonIndex + 1);
          quoted = true;
          index = colonIndex;
          continue;
        }
      }

      index = lookahead - 1;
      continue;
    }

    output += char;
  }

  return { output, quoted };
}

function convertSingleQuotedStrings(input) {
  let output = '';
  let quote = null;
  let escaped = false;
  let converted = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];

    if (quote === '"') {
      output += char;
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        quote = null;
      }
      continue;
    }

    if (quote === "'") {
      let value = '';

      while (index < input.length) {
        const current = input[index];

        if (current === '\\' && index + 1 < input.length) {
          value += current;
          index += 1;
          value += input[index];
          index += 1;
          continue;
        }

        if (current === "'") {
          output += toJsonDoubleQuotedString(value);
          converted = true;
          quote = null;
          break;
        }

        value += current;
        index += 1;
      }

      if (quote === "'") {
        output += `'${value}`;
        break;
      }

      continue;
    }

    if (char === '"') {
      quote = char;
      output += char;
      continue;
    }

    if (char === "'") {
      quote = char;
      continue;
    }

    output += char;
  }

  return { output, converted };
}

export function repairJsonLike(input) {
  const repairs = [];
  let normalized = String(input);

  const withSmartQuotes = normalizeSmartQuotes(normalized);
  if (withSmartQuotes !== normalized) {
    repairs.push('Normalized smart quotes');
    normalized = withSmartQuotes;
  }

  const commentStripped = stripComments(normalized);
  if (commentStripped.removedBlockComments) {
    repairs.push('Removed block comments');
  }
  if (commentStripped.removedLineComments) {
    repairs.push('Removed line comments');
  }
  normalized = commentStripped.output;

  const quotedKeys = quoteBareObjectKeys(normalized);
  if (quotedKeys.quoted) {
    repairs.push('Quoted bare object keys');
    normalized = quotedKeys.output;
  }

  const singleQuotedConverted = convertSingleQuotedStrings(normalized);
  if (singleQuotedConverted.converted) {
    repairs.push('Converted single-quoted strings');
    normalized = singleQuotedConverted.output;
  }

  const withoutTrailingCommas = normalized.replace(TRAILING_COMMAS, '$1');
  if (withoutTrailingCommas !== normalized) {
    repairs.push('Removed trailing commas');
    normalized = withoutTrailingCommas;
  }

  try {
    const data = JSON.parse(normalized);
    return {
      ok: true,
      data,
      formatted: JSON.stringify(data, null, 2),
      repairs
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      formatted: '',
      repairs
    };
  }
}

export function formatRepairReport(result) {
  const lines = [
    `Parse result: ${result.ok ? 'valid JSON ready' : 'still not parseable'}`,
    `Repair count: ${result.repairs.length}`,
    'Repairs:'
  ];

  if (result.repairs.length) {
    lines.push(...result.repairs.map((repair) => `- ${repair}`));
  } else {
    lines.push('- No repairs needed');
  }

  lines.push(`Output size: ${result.formatted.length} chars`);

  if (!result.ok) {
    lines.push(`Error: ${result.error}`);
  }

  return lines.join('\n');
}
