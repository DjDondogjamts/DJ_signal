const fs = require('fs');
const path = require('path');

console.log('=== Checking app directory location ===');

// Check if app/ exists at root
const rootApp = path.join(process.cwd(), 'app');
const rootAppExists = fs.existsSync(rootApp);

console.log('Current directory:', process.cwd());
console.log('app/ at root:', rootAppExists);

// List all files at root
const rootFiles = fs.readdirSync(process.cwd());
console.log('Files at root:', rootFiles);

// Check if app/ is inside a subfolder (common mistake)
const possibleFolders = rootFiles.filter(f => {
  const fullPath = path.join(process.cwd(), f);
  return fs.statSync(fullPath).isDirectory() && fs.existsSync(path.join(fullPath, 'app'));
});

if (possibleFolders.length > 0) {
  console.log('\n*** FOUND app/ INSIDE SUBFOLDER:', possibleFolders[0]);
  console.log('This is why Vercel fails!\n');

  // Move everything from subfolder to root
  const subfolder = path.join(process.cwd(), possibleFolders[0]);
  const items = fs.readdirSync(subfolder);

  for (const item of items) {
    const src = path.join(subfolder, item);
    const dest = path.join(process.cwd(), item);
    if (!fs.existsSync(dest)) {
      fs.renameSync(src, dest);
      console.log('Moved:', item, '→ root');
    }
  }

  console.log('\n*** Fixed! All files moved to root.\n');
}

if (!rootAppExists && possibleFolders.length === 0) {
  console.log('\n*** ERROR: app/ directory not found anywhere!');
  console.log('Please make sure app/ is at the root of your repository.\n');
  process.exit(1);
}

console.log('=== Check complete ===\n');
