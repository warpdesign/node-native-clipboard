const { copy, paste } = require('../index.js');
const fs = require('fs');

console.log('=== Testing Quoted Paths ===\n');

// Create test files with spaces and special characters
const testDir = '/tmp/test clipboard';
const file1 = testDir + '/foo bar.txt';
const file2 = testDir + '/file, with comma.txt';
const file3 = testDir + '/normal.txt';

// Clean up and recreate
if (fs.existsSync(testDir)) {
  fs.rmSync(testDir, { recursive: true });
}
fs.mkdirSync(testDir, { recursive: true });

// Create test files
fs.writeFileSync(file1, 'content 1');
fs.writeFileSync(file2, 'content 2');
fs.writeFileSync(file3, 'content 3');

console.log('✓ Created test files:');
console.log('  1.', file1);
console.log('  2.', file2);
console.log('  3.', file3);
console.log();

// Test copying all three files
console.log('Copying all three files to clipboard...');
copy([file1, file2, file3]);

const result = paste();
console.log('\nPaste result:', result);
console.log('Count:', result ? result.length : 0);

if (result && result.length === 3) {
  console.log('✓ All 3 files copied successfully!');
  console.log();
  console.log('🎯 Now try pasting in Finder (Cmd+V)');
  console.log('You should see:');
  console.log('  - foo bar.txt');
  console.log('  - file, with comma.txt');
  console.log('  - normal.txt');
} else {
  console.log('✗ Something went wrong');
}

console.log('\nTest files location:', testDir);
console.log('You can open this folder in Finder to verify');
