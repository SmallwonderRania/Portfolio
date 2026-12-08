const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const outDirs = ['dist', 'public'];

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.lstatSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else if (stat.isFile()) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

console.log('Building portfolio output...');

// Read widgets bundle into memory first before writing into dist/ or public/
const widgetsJsSrc = path.join(rootDir, 'dist', 'widgets.js');
const widgetsCssSrc = path.join(rootDir, 'dist', 'widgets.css');
const widgetsJs = fs.existsSync(widgetsJsSrc) ? fs.readFileSync(widgetsJsSrc) : null;
const widgetsCss = fs.existsSync(widgetsCssSrc) ? fs.readFileSync(widgetsCssSrc) : null;

for (const dirName of outDirs) {
  const targetRoot = path.join(rootDir, dirName);
  fs.mkdirSync(targetRoot, { recursive: true });

  for (const file of ['index.html', 'styles.css', 'script.js']) {
    const src = path.join(rootDir, file);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(targetRoot, file));
    }
  }

  copyRecursive(path.join(rootDir, 'assets'), path.join(targetRoot, 'assets'));

  // index.html references "dist/widgets.js" and "dist/widgets.css"
  const nestedDist = path.join(targetRoot, 'dist');
  fs.mkdirSync(nestedDist, { recursive: true });
  if (widgetsJs) {
    fs.writeFileSync(path.join(targetRoot, 'widgets.js'), widgetsJs);
    fs.writeFileSync(path.join(nestedDist, 'widgets.js'), widgetsJs);
  }
  if (widgetsCss) {
    fs.writeFileSync(path.join(targetRoot, 'widgets.css'), widgetsCss);
    fs.writeFileSync(path.join(nestedDist, 'widgets.css'), widgetsCss);
  }
  console.log(`Prepared ${dirName}/ (${fs.readdirSync(targetRoot).join(', ')})`);
}

console.log('Portfolio build complete.');
