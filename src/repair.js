const SMART_QUOTES = /[“”‘’]/g;
const BARE_KEYS = /([{,]\s*)([A-Za-z_$][\w$-]*)(\s*:)/g;
const TRAILING_COMMAS = /,\s*([}\]])/g;
const SINGLE_QUOTED_STRING = /'((?:\\.|[^'\\])*)'/g;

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

  const withQuotedKeys = normalized.replace(BARE_KEYS, '$1"$2"$3');
  if (withQuotedKeys !== normalized) {
    repairs.push('Quoted bare object keys');
    normalized = withQuotedKeys;
  }

  const withDoubleQuotedStrings = normalized.replace(
    SINGLE_QUOTED_STRING,
    (_, value) => toJsonDoubleQuotedString(value)
  );
  if (withDoubleQuotedStrings !== normalized) {
    repairs.push('Converted single-quoted strings');
    normalized = withDoubleQuotedStrings;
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
