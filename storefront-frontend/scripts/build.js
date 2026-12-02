'use strict';

const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');
const distDir = path.join(__dirname, '..', 'dist');

console.log('Building storefront-frontend bundle...');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy static assets
const filesToCopy = ['index.html', 'style.css', 'app.js', 'formatters.js', 'apiClient.js'];
for (const file of filesToCopy) {
  const srcPath = path.join(srcDir, file);
  const destPath = path.join(distDir, file);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied ${file} -> dist/`);
  }
}

console.log('Build complete. Assets placed in dist/');
