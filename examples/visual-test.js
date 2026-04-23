const { copy, paste, listen, unlisten } = require('../src/index.js');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Parse comma-separated paths, properly handling quoted strings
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

function showMenu() {
    console.log('\n=== Clipboard Tester ===');
    console.log('1. Copy files to clipboard');
    console.log('2. Paste files from clipboard');
    console.log('3. Copy your home directory');
    console.log('4. Listen for clipboard changes');
    console.log('5. Exit');
    console.log();                                                                   
                                                                                     
    rl.question('Choose an option: ', (answer) => {                                  
      switch(answer) {                                                               
        case '1':
          rl.question('Enter file paths (comma-separated, quotes optional): ', (paths) => {
            const files = parsePaths(paths);
            console.log('Parsed paths:', files);
            copy(files);
            console.log('✓ Copied', files.length, 'file(s) to clipboard');
            showMenu();
          });
          break;                                                                     
                                                                                     
        case '2':                                                                    
          const files = paste();                                                     
          if (files) {                                                               
            console.log('✓ Found', files.length, 'file(s):');                        
            files.forEach((f, i) => console.log(`  ${i+1}. ${f}`));                  
          } else {                                                                   
            console.log('✗ No files in clipboard');                                  
          }                                                                          
          showMenu();                                                                
          break;                                                                     
                                                                                     
        case '3':
          const home = require('os').homedir();
          copy([home]);
          console.log('✓ Copied your home directory:', home);
          console.log('Try pasting in your file manager (Finder/Explorer/Nautilus)!');
          showMenu();
          break;

        case '4':
          console.log('👂 Starting clipboard listener...');
          console.log('Polling every 2 seconds. Try copying files!');
          console.log('Press any key to stop and return to menu.\n');

          const listenerId = listen((event) => {
            console.log('📋 Clipboard changed!');
            console.log('  Files:', event.files || 'none');
            console.log('  Time:', new Date(event.timestamp * 1000).toISOString());
            console.log();
          });

          // Wait for any keypress to stop listening
          process.stdin.setRawMode(true);
          process.stdin.resume();
          process.stdin.once('data', () => {
            process.stdin.setRawMode(false);
            process.stdin.pause();
            unlisten(listenerId);
            console.log('\n✓ Stopped listening');
            showMenu();
          });
          break;

        case '5':
          console.log('Goodbye!');
          rl.close();
          break;                                                                     
                                                                                     
        default:                                                                     
          console.log('Invalid option');                                             
          showMenu();                                                                
      }                                                                              
    });                                                                              
  }                                                                                  
                                                                                     
  console.log('Welcome to the Clipboard Tester!');
  console.log('You can interact with your system clipboard using this tool.\n');
  showMenu();                        