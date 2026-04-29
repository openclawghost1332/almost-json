const SMART_QUOTES = /[“”‘’]/g;
const BLOCK_COMMENTS = /\/\*[\s\S]*?\*\//g;
const LINE_COMMENTS = /(^|[^:])\/\/.*$/gm;
const BARE_KEYS = /([{,]\s*)([A-Za-z_$][\w$-]*)(\s*:)/g;
const TRAILING_COMMAS = /,\s*([}\]])/g;
const SINGLE_QUOTED_STRING = /'((?:\\.|[^'\\])*)'/g;

function normalizeSmartQuotes(input) {
  return input.replace(SMART_QUOTES, (char) => {
    if (char === '“' || char === '”') return '"';
    return "'";
  });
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

  const withoutBlockComments = normalized.replace(BLOCK_COMMENTS, '');
  const withoutComments = withoutBlockComments.replace(LINE_COMMENTS, '$1');
  if (withoutComments !== normalized) {
    repairs.push('Removed line comments');
    normalized = withoutComments;
  }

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
