import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const DIST_DIRECTORY = path.resolve('dist');
const ASSETS_DIRECTORY = path.join(DIST_DIRECTORY, 'assets');

const kilobytesToBytes = (kilobytes) => kilobytes * 1024;

const budgets = {
  maximumCssAssetBytes: kilobytesToBytes(Number(process.env.MAX_CSS_ASSET_KB ?? 120)),

  maximumJavaScriptAssetBytes: kilobytesToBytes(Number(process.env.MAX_JS_ASSET_KB ?? 500)),

  maximumTotalCssBytes: kilobytesToBytes(Number(process.env.MAX_TOTAL_CSS_KB ?? 250)),

  maximumTotalJavaScriptBytes: kilobytesToBytes(Number(process.env.MAX_TOTAL_JS_KB ?? 1_000)),
};

function formatKilobytes(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

async function getFiles(directory) {
  const directoryEntries = await readdir(directory, {
    withFileTypes: true,
  });

  const files = [];

  for (const directoryEntry of directoryEntries) {
    const absolutePath = path.join(directory, directoryEntry.name);

    if (directoryEntry.isDirectory()) {
      files.push(...(await getFiles(absolutePath)));

      continue;
    }

    files.push(absolutePath);
  }

  return files;
}

function getAssetType(filePath) {
  if (filePath.endsWith('.js')) {
    return 'javascript';
  }

  if (filePath.endsWith('.css')) {
    return 'css';
  }

  return undefined;
}

async function readAssets() {
  try {
    const filePaths = await getFiles(ASSETS_DIRECTORY);

    return Promise.all(
      filePaths.map(async (filePath) => {
        const fileStats = await stat(filePath);

        return {
          filePath,
          relativePath: path.relative(DIST_DIRECTORY, filePath),
          size: fileStats.size,
          type: getAssetType(filePath),
        };
      }),
    );
  } catch (error) {
    throw new Error('Build assets were not found. Run the production build first.', {
      cause: error,
    });
  }
}

function printAssetTable(assets) {
  const sortedAssets = [...assets].sort(
    (firstAsset, secondAsset) => secondAsset.size - firstAsset.size,
  );

  console.log('\nProduction assets:\n');

  for (const asset of sortedAssets) {
    console.log(`${formatKilobytes(asset.size).padStart(12)}  ${asset.relativePath}`);
  }
}

function checkIndividualAssets(assets, violations) {
  for (const asset of assets) {
    if (asset.type === 'javascript' && asset.size > budgets.maximumJavaScriptAssetBytes) {
      violations.push(
        `${asset.relativePath} is ${formatKilobytes(
          asset.size,
        )}; maximum JavaScript asset size is ${formatKilobytes(
          budgets.maximumJavaScriptAssetBytes,
        )}.`,
      );
    }

    if (asset.type === 'css' && asset.size > budgets.maximumCssAssetBytes) {
      violations.push(
        `${asset.relativePath} is ${formatKilobytes(
          asset.size,
        )}; maximum CSS asset size is ${formatKilobytes(budgets.maximumCssAssetBytes)}.`,
      );
    }
  }
}

function checkTotals(assets, violations) {
  const totalJavaScriptBytes = assets
    .filter((asset) => asset.type === 'javascript')
    .reduce((total, asset) => total + asset.size, 0);

  const totalCssBytes = assets
    .filter((asset) => asset.type === 'css')
    .reduce((total, asset) => total + asset.size, 0);

  console.log('\nTotals:\n');
  console.log(`JavaScript: ${formatKilobytes(totalJavaScriptBytes)}`);
  console.log(`CSS:        ${formatKilobytes(totalCssBytes)}`);

  if (totalJavaScriptBytes > budgets.maximumTotalJavaScriptBytes) {
    violations.push(
      `Total JavaScript size is ${formatKilobytes(
        totalJavaScriptBytes,
      )}; maximum is ${formatKilobytes(budgets.maximumTotalJavaScriptBytes)}.`,
    );
  }

  if (totalCssBytes > budgets.maximumTotalCssBytes) {
    violations.push(
      `Total CSS size is ${formatKilobytes(totalCssBytes)}; maximum is ${formatKilobytes(
        budgets.maximumTotalCssBytes,
      )}.`,
    );
  }
}

async function main() {
  const assets = await readAssets();
  const relevantAssets = assets.filter((asset) => asset.type);

  const violations = [];

  printAssetTable(relevantAssets);
  checkIndividualAssets(relevantAssets, violations);
  checkTotals(relevantAssets, violations);

  if (violations.length === 0) {
    console.log('\nBundle size budgets passed.');

    return;
  }

  console.error('\nBundle size budget violations:\n');

  for (const violation of violations) {
    console.error(`- ${violation}`);
  }

  process.exitCode = 1;
}

await main();
