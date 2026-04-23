const { listen, unlisten, copy } = require('../src/index.js');

console.log('Starting clipboard listener...');
console.log('Default interval: 2 seconds');
console.log('Try copying files in your file manager!\n');

const listenerId = listen((event) => {
  console.log('📋 Clipboard changed!');
  console.log('  Files:', event.files || 'none');
  console.log('  Time:', new Date(event.timestamp * 1000).toISOString());
  console.log();
});

console.log('Listener ID:', listenerId);
console.log('Press Ctrl+C to stop\n');

// Test programmatic copy after 3 seconds
setTimeout(() => {
  console.log('Testing programmatic copy...');
  copy(['/tmp/test1.txt', '/tmp/test2.txt']);
  console.log('(Should detect change within 2 seconds)\n');
}, 3000);

// Keep process alive
process.on('SIGINT', () => {
  console.log('\nStopping listener...');
  unlisten(listenerId);
  process.exit(0);
});
