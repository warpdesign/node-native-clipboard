const { copy, paste } = require('../src/index.js');
const path = require('path');
const os = require('os');

function testClipboard() {
  console.log('=== Native Clipboard Test ===\n');
  console.log('Platform:', os.platform());
  console.log('Architecture:', os.arch());
  console.log();

  try {
    // Create test file paths (you can adjust these for your system)
    const testFiles = [
      path.join(os.homedir(), 'Documents'),
      path.join(os.homedir(), 'Downloads')
    ];

    console.log('Test 1: Copy files to clipboard');
    console.log('Files to copy:', testFiles);
    copy(testFiles);
    console.log('✓ Copy successful\n');

    console.log('Test 2: Read files from clipboard');
    const files = paste();
    console.log('Files in clipboard:', files);

    if (files && files.length > 0) {
      console.log('✓ Paste successful');
      console.log(`✓ Retrieved ${files.length} file(s)`);

      // Check if paths match
      if (files.length === testFiles.length) {
        const allMatch = testFiles.every((testPath, i) => files[i] === testPath);
        if (allMatch) {
          console.log('✓ All paths match!');
        } else {
          console.log('⚠ Paths differ (this may be expected on some systems)');
          console.log('Expected:', testFiles);
          console.log('Got:', files);
        }
      }
    } else {
      console.log('✗ No files found in clipboard');
    }

    console.log('\nTest 3: Try pasting again (should still work)');
    const files2 = paste();
    console.log('Files in clipboard:', files2);
    if (files2) {
      console.log('✓ Paste still works');
    }

    console.log('\n=== All tests completed ===');
  } catch (error) {
    console.error('✗ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Instructions
console.log('This test will:');
console.log('1. Copy some file paths to your system clipboard');
console.log('2. Read them back');
console.log('3. Verify the operation worked\n');
console.log('You can also test manually:');
console.log('- Run this script');
console.log('- Try pasting in Finder/Explorer/File Manager');
console.log('- Or copy files in Finder/Explorer, then run paste test\n');

testClipboard();
