// Test the path parser
function parsePaths(input) {
  const paths = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = null;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if ((char === '"' || char === "'") && (i === 0 || input[i-1] !== '\\')) {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        inQuotes = false;
        quoteChar = null;
      } else {
        current += char;
      }
    } else if (char === ',' && !inQuotes) {
      if (current.trim()) {
        paths.push(current.trim());
      }
      current = '';
    } else {
      current += char;
    }
  }

  // Add the last path
  if (current.trim()) {
    paths.push(current.trim());
  }

  return paths;
}

console.log('=== Path Parser Tests ===\n');

// Test 1: Simple paths without quotes
console.log('Test 1: Simple paths');
const test1 = '/tmp/file1.txt,/tmp/file2.txt';
console.log('Input:', test1);
console.log('Output:', parsePaths(test1));
console.log();

// Test 2: Paths with spaces, using quotes
console.log('Test 2: Quoted paths with spaces');
const test2 = '"/tmp/foo bar/yolo.txt","/tmp/dtc,.txt"';
console.log('Input:', test2);
console.log('Output:', parsePaths(test2));
console.log();

// Test 3: Mixed quoted and unquoted
console.log('Test 3: Mixed quoted and unquoted');
const test3 = '/tmp/simple.txt,"/tmp/with spaces/file.txt",/tmp/another.txt';
console.log('Input:', test3);
console.log('Output:', parsePaths(test3));
console.log();

// Test 4: Single quoted paths
console.log('Test 4: Single quotes');
const test4 = "'/tmp/foo bar/yolo.txt','/tmp/another file.txt'";
console.log('Input:', test4);
console.log('Output:', parsePaths(test4));
console.log();

// Test 5: Paths with commas inside quotes
console.log('Test 5: Commas inside quotes');
const test5 = '"/tmp/file,with,commas.txt",/tmp/normal.txt';
console.log('Input:', test5);
console.log('Output:', parsePaths(test5));
console.log();

// Test 6: Single path with quotes
console.log('Test 6: Single quoted path');
const test6 = '"/tmp/foo bar/yolo.txt"';
console.log('Input:', test6);
console.log('Output:', parsePaths(test6));
