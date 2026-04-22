# Testing Guide

## Quick Answer: Yes, Files with Spaces ARE Supported! ✅

The module fully supports file paths with spaces, commas, and special characters. The issue was with how the `visual-test.js` script parsed your input, **not** with the module itself.

## How to Enter Paths with Spaces

### Option 1: Use the Updated visual-test.js (RECOMMENDED)

The `examples/visual-test.js` has been updated to properly handle quoted paths:

```bash
npm run example
```

Choose option 1, then enter paths like:
```
"/tmp/foo bar/yolo.txt","/tmp/file, with comma.txt",/tmp/normal.txt
```

**Rules:**
- Separate multiple paths with commas
- Use quotes (single `'` or double `"`) around paths with spaces or commas
- Unquoted paths also work if they don't have spaces
- Both styles can be mixed

**Examples:**
```
# Single file with spaces
"/tmp/foo bar/yolo.txt"

# Multiple files with spaces
"/tmp/foo bar/yolo.txt","/tmp/another file.txt"

# Mixed quoted and unquoted
/tmp/simple.txt,"/tmp/with spaces.txt",/tmp/another.txt

# Files with commas in the name
"/tmp/file, with comma.txt","/tmp/normal.txt"
```

### Option 2: Use Node.js Directly (NO QUOTES NEEDED)

When using the module directly in Node.js, you don't need quotes because you're passing an array:

```javascript
const { copy, paste } = require('./src/index.js');

// Spaces work fine - no quotes needed!
copy(['/tmp/foo bar/yolo.txt', '/tmp/another file.txt']);

const files = paste();
console.log(files);
```

### Option 3: Create Test Files First

Create actual test files to experiment with:

```bash
node test/test-quoted-paths.js
```

This creates three test files with spaces and special characters, copies them to clipboard, and lets you paste them in Finder to verify.

## Common Issues

### ❌ Issue: "No files in clipboard" when using visual-test.js with spaces

**Cause:** You didn't use quotes around the path

**Solution:**
```
❌ BAD:  /tmp/foo bar/yolo.txt
✅ GOOD: "/tmp/foo bar/yolo.txt"
```

### ❌ Issue: Finder won't paste the files

**Cause:** The files don't actually exist on disk

**Solution:** Make sure the files you're copying actually exist:
```bash
# Create a test file first
mkdir -p "/tmp/foo bar"
touch "/tmp/foo bar/yolo.txt"

# Then copy it
npm run example
# Enter: "/tmp/foo bar/yolo.txt"
```

### ❌ Issue: Multiple files not working

**Cause:** Forgot to separate with commas

**Solution:**
```
❌ BAD:  "/tmp/file1.txt" "/tmp/file2.txt"
✅ GOOD: "/tmp/file1.txt","/tmp/file2.txt"
```

## Test Scripts Available

### 1. `npm test` - Basic functionality test
Tests copy and paste with simple paths

### 2. `npm run example` - Interactive testing
Menu-driven interface for testing various scenarios (runs examples/visual-test.js)

## Examples That Work

### Example 1: Single file with spaces
```bash
node -e "require('./src/index.js').copy(['/Users/nicolas.ramz/Library/Application Support'])"
```

### Example 2: Multiple files programmatically
```javascript
const { copy, paste } = require('./src/index.js');
const fs = require('fs');

// Create test files
fs.mkdirSync('/tmp/test folder', { recursive: true });
fs.writeFileSync('/tmp/test folder/file 1.txt', 'test');
fs.writeFileSync('/tmp/test folder/file 2.txt', 'test');

// Copy them
copy([
  '/tmp/test folder/file 1.txt',
  '/tmp/test folder/file 2.txt'
]);

// Verify
console.log(paste());
// Output: [ '/tmp/test folder/file 1.txt', '/tmp/test folder/file 2.txt' ]
```

### Example 3: Using the interactive example
```bash
npm run example
# Choose: 1
# Enter: "/tmp/test folder/file 1.txt","/tmp/test folder/file 2.txt"
# Choose: 2 (to verify)
```

## Summary

✅ **The module fully supports:**
- File paths with spaces
- File paths with commas
- File paths with special characters
- Multiple files at once
- Non-ASCII characters in filenames

🎯 **Just remember:**
- When entering paths in the interactive example (`npm run example`), use quotes if they have spaces or commas
- When using the module in code, no quotes needed (they're strings in an array)
- Files must exist on disk for Finder to paste them

## Quick Test

Run this to create and test files with spaces right now:

```bash
# Create test files
mkdir -p "/tmp/test folder"
touch "/tmp/test folder/file with spaces.txt"

# Test them
node -e "
const { copy, paste } = require('./src/index.js');
copy(['/tmp/test folder/file with spaces.txt']);
console.log('Copied:', paste());
console.log('✓ Now try pasting in Finder!');
"
```
