const { listen, unlisten } = require('../src/index.js');

console.log('Starting clipboard listener with 5-second interval...\n');

const listenerId = listen((event) => {
  console.log('📋 Change detected!', event.files || 'no files');
}, { interval: 5000 });

console.log('Polling every 5 seconds. Try copying files!\n');
console.log('Press Ctrl+C to stop');

process.on('SIGINT', () => {
  unlisten(listenerId);
  process.exit(0);
});
