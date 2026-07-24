import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const sourceDirectory = path.resolve('src');

const forbiddenPatterns = [
  {
    name: 'Unsafe HTML rendering',
    pattern: /dangerouslySetInnerHTML/g,
  },
  {
    name: 'Dynamic code execution',
    pattern: /\beval\s*\(|new\s+Function\s*\(/g,
  },
  {
    name: 'Document write',
    pattern: /document\.write\s*\(/g,
  },
  {
    name: 'Direct cookie access',
    pattern: /document\.cookie/g,
  },
];

const reviewPatterns = [
  {
    name: 'localStorage usage',
    pattern: /\blocalStorage\b/g,
  },
  {
    name: 'sessionStorage usage',
    pattern: /\bsessionStorage\b/g,
  },
  {
    name: 'IndexedDB usage',
    pattern: /\bindexedDB\b/g,
  },
];

async function getSourceFiles(directory) {
  const entries = await readdir(directory, {
    withFileTypes: true,
  });

  const files = [];

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await getSourceFiles(filePath)));
      continue;
    }

    if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(filePath);
    }
  }

  return files;
}

function findMatches(content, pattern) {
  return content.split('\n').flatMap((line, index) => {
    pattern.lastIndex = 0;

    return pattern.test(line)
      ? [
          {
            line: index + 1,
            text: line.trim(),
          },
        ]
      : [];
  });
}

async function main() {
  const files = await getSourceFiles(sourceDirectory);

  const violations = [];
  const reviewItems = [];

  for (const file of files) {
    const content = await readFile(file, 'utf8');
    const relativePath = path.relative(process.cwd(), file);

    for (const rule of forbiddenPatterns) {
      for (const match of findMatches(content, rule.pattern)) {
        violations.push({
          ...match,
          file: relativePath,
          rule: rule.name,
        });
      }
    }

    for (const rule of reviewPatterns) {
      for (const match of findMatches(content, rule.pattern)) {
        reviewItems.push({
          ...match,
          file: relativePath,
          rule: rule.name,
        });
      }
    }
  }

  if (reviewItems.length > 0) {
    console.warn('\nBrowser storage usage requiring review:\n');

    for (const item of reviewItems) {
      console.warn(`- ${item.file}:${item.line} — ${item.rule}`);
    }
  }

  if (violations.length === 0) {
    console.log('\nSource security checks passed.');
    return;
  }

  console.error('\nSource security violations:\n');

  for (const violation of violations) {
    console.error(`- ${violation.file}:${violation.line} — ${violation.rule}`);
  }

  process.exitCode = 1;
}

await main();
