const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      results.push(file);
    }
  });
  return results;
}

const files = walk(path.join(__dirname, 'src'));

let changedFiles = 0;

files.forEach(file => {
  // Skip lib/api.ts and AuthContext which handles login (login endpoint might not need apiFetch, actually AuthContext login uses fetch directly and shouldn't attach token if it doesn't have one, but it's fine)
  if (file.includes('lib\\api.ts')) return;
  if (file.includes('AuthContext.tsx')) return;

  let content = fs.readFileSync(file, 'utf8');
  let originalContent = content;

  // Replace fetch('http://localhost:3002/api/...') with apiFetch('/api/...')
  content = content.replace(/fetch\(['"]http:\/\/localhost:3002(\/api\/.*?)['"]/g, "apiFetch('$1'");
  // Replace fetch(`http://localhost:3002/api/...`) with apiFetch(`/api/...`)
  content = content.replace(/fetch\(`http:\/\/localhost:3002(\/api\/.*?)`/g, "apiFetch(`$1`");

  if (content !== originalContent) {
    // Need to add import { apiFetch } from '@/lib/api';
    if (!content.includes('import { apiFetch }')) {
      // Find the last import statement or the beginning of the file
      const importMatches = [...content.matchAll(/^import .*?;?$/gm)];
      if (importMatches.length > 0) {
        const lastImport = importMatches[importMatches.length - 1];
        const index = lastImport.index + lastImport[0].length;
        content = content.slice(0, index) + "\nimport { apiFetch } from '@/lib/api';" + content.slice(index);
      } else {
        content = "import { apiFetch } from '@/lib/api';\n" + content;
      }
    }
    fs.writeFileSync(file, content, 'utf8');
    changedFiles++;
    console.log(`Updated ${file}`);
  }
});

console.log(`Updated ${changedFiles} files.`);
