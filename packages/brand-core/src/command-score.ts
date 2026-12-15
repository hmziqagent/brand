import { foldForSearch } from "./i18n/format.ts";

const SCORE_CONTINUE_MATCH = 1;
const SCORE_SPACE_WORD_JUMP = 0.9;
const SCORE_NON_SPACE_WORD_JUMP = 0.8;
const SCORE_CHARACTER_JUMP = 0.17;
const SCORE_TRANSPOSITION = 0.1;
const PENALTY_SKIPPED = 0.999;
const PENALTY_CASE_MISMATCH = 0.9999;
const PENALTY_NOT_COMPLETE = 0.99;

const IS_GAP_REGEXP = /[\\/_+.#"@[({&]/;
const COUNT_GAPS_REGEXP = /[\\/_+.#"@[({&]/g;
const IS_SPACE_REGEXP = /[\s-]/;
const COUNT_SPACE_REGEXP = /[\s-]/g;

type Memo = Record<string, number>;

type Match = {
  string: string;
  abbreviation: string;
  lowerString: string;
  lowerAbbreviation: string;
  memo: Memo;
};

function positionMultiplier(match: Match, index: number, stringIndex: number): number {
  if (index === stringIndex) return SCORE_CONTINUE_MATCH;
  const previous = match.string.charAt(index - 1);
  if (IS_GAP_REGEXP.test(previous)) {
    const breaks = match.string.slice(stringIndex, index - 1).match(COUNT_GAPS_REGEXP);
    const skipped = breaks && stringIndex > 0 ? PENALTY_SKIPPED ** breaks.length : 1;
    return SCORE_NON_SPACE_WORD_JUMP * skipped;
  }
  if (IS_SPACE_REGEXP.test(previous)) {
    const breaks = match.string.slice(stringIndex, index - 1).match(COUNT_SPACE_REGEXP);
    const skipped = breaks && stringIndex > 0 ? PENALTY_SKIPPED ** breaks.length : 1;
    return SCORE_SPACE_WORD_JUMP * skipped;
  }
  const skipped = stringIndex > 0 ? PENALTY_SKIPPED ** (index - stringIndex) : 1;
  return SCORE_CHARACTER_JUMP * skipped;
}

function inner(match: Match, stringIndex: number, abbreviationIndex: number): number {
  if (abbreviationIndex === match.abbreviation.length) {
    return stringIndex === match.string.length ? SCORE_CONTINUE_MATCH : PENALTY_NOT_COMPLETE;
  }
  const key = `${stringIndex},${abbreviationIndex}`;
  if (match.memo[key] !== undefined) return match.memo[key];

  const abbreviationChar = match.lowerAbbreviation.charAt(abbreviationIndex);
  let index = match.lowerString.indexOf(abbreviationChar, stringIndex);
  let highScore = 0;

  while (index >= 0) {
    const base = inner(match, index + 1, abbreviationIndex + 1);
    let score = base;
    if (score > highScore) {
      score = base * positionMultiplier(match, index, stringIndex);
      if (match.string.charAt(index) !== match.abbreviation.charAt(abbreviationIndex)) score *= PENALTY_CASE_MISMATCH;
    }
    if (
      score < SCORE_TRANSPOSITION &&
      match.lowerString.charAt(index - 1) === match.lowerAbbreviation.charAt(abbreviationIndex + 1)
    ) {
      score = Math.max(score, inner(match, index + 1, abbreviationIndex + 2) * SCORE_TRANSPOSITION);
    } else if (
      match.lowerAbbreviation.charAt(abbreviationIndex + 1) === match.lowerAbbreviation.charAt(abbreviationIndex) &&
      match.lowerString.charAt(index - 1) !== match.lowerAbbreviation.charAt(abbreviationIndex)
    ) {
      score = Math.max(score, inner(match, index + 1, abbreviationIndex + 2) * SCORE_TRANSPOSITION);
    }
    if (score > highScore) highScore = score;
    index = match.lowerString.indexOf(abbreviationChar, index + 1);
  }

  match.memo[key] = highScore;
  return highScore;
}

function formatInput(value: string): string {
  return value.toLowerCase().replace(COUNT_SPACE_REGEXP, " ");
}

export function computeCommandScore(command: string, search: string, commandKeywords?: string[]): number {
  const text = commandKeywords && commandKeywords.length > 0 ? `${command} ${commandKeywords.join(" ")}` : command;
  const match: Match = {
    string: text,
    abbreviation: search,
    lowerString: formatInput(text),
    lowerAbbreviation: formatInput(search),
    memo: {},
  };
  return inner(match, 0, 0);
}

export function searchScore(fields: readonly string[], search: string, locale?: string): number {
  const query = foldForSearch(search, locale);
  if (query === "") return 1;
  const text = fields
    .map((field) => foldForSearch(field, locale))
    .filter(Boolean)
    .join(" ");
  return computeCommandScore(text, query);
}
