export interface ImportedRow {
  line: number;
  front: string;
  back: string;
}

export interface SkippedLine {
  line: number;
  text: string;
}

const SEPARATORS = ['\t', ' — ', ' – ', ' - ', ';'];

function parseCsvFields(line: string): string[] {
  const fields: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];
    if (quoted && char === '"' && next === '"') {
      field += '"';
      i++;
    } else if (quoted && char === '"') {
      quoted = false;
    } else if (quoted) {
      field += char;
    } else if (char === '"' && field.trim() === '') {
      quoted = true;
      field = '';
    } else if (char === ',') {
      fields.push(field);
      field = '';
    } else {
      field += char;
    }
  }
  fields.push(field);
  return fields;
}

function splitFrontBack(line: string): [string, string] | null {
  for (const separator of SEPARATORS) {
    const index = line.indexOf(separator);
    if (index > 0) return [line.slice(0, index), line.slice(index + separator.length)];
  }
  if (!line.includes(',')) return null;
  const [front = '', ...rest] = parseCsvFields(line);
  return [front, rest.join(',')];
}

export function parseList(text: string): { rows: ImportedRow[]; skipped: SkippedLine[] } {
  const rows: ImportedRow[] = [];
  const skipped: SkippedLine[] = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const [front = '', back = ''] = splitFrontBack(trimmed) ?? [];
    if (front.trim() && back.trim()) rows.push({ line, front: front.trim(), back: back.trim() });
    else skipped.push({ line, text: trimmed });
  });
  return { rows, skipped };
}
