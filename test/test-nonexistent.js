const { copy, paste } = require('../index.js');
const fs = require('fs');

console.log('=== Testing Non-Existent Files ===\n');

// Test with a file that DOES NOT exist
console.log('Test 1: Non-existent file');
const fakePath = '/tmp/this-file-does-not-exist.txt';
console.log('File exists?', fs.existsSync(fakePath));
console.log('Copying:', fakePath);
copy([fakePath]);
console.log('✓ Copied to clipboard');

const result1 = paste();
console.log('Paste result from our module:', result1);

console.log('\nNow try pasting in Finder (Cmd+V)');
console.log('Does it work? (probably not - Finder may ignore non-existent files)\n');

// Test with a file that DOES exist
console.log('\n=== Test 2: File that EXISTS ===');
const home = require('os').homedir();
const realPath = home + '/Documents';
console.log('File exists?', fs.existsSync(realPath));
console.log('Copying:', realPath);
copy([realPath]);
console.log('✓ Copied to clipboard');

const result2 = paste();
console.log('Paste result from our module:', result2);

console.log('\nNow try pasting in Finder (Cmd+V)');
console.log('This should work!\n');

// Test: Create actual temp file with spaces
console.log('\n=== Test 3: Creating REAL file with spaces ===');
const tempDir = '/tmp/test folder';
const tempFile = tempDir + '/file with spaces.txt';

// Create directory and file
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}
fs.writeFileSync(tempFile, 'test content');

console.log('Created file:', tempFile);
console.log('File exists?', fs.existsSync(tempFile));
console.log('Copying to clipboard...');
copy([tempFile]);

const result3 = paste();
console.log('Paste result from our module:', result3);

console.log('\n🎯 Now try pasting in Finder - this SHOULD work!');
console.log('You should see: "file with spaces.txt"');
