#!/usr/bin/env node

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function generateSHA1(input, isFile = false) {
  let data;
  
  if (isFile) {
    if (!fs.existsSync(input)) {
      console.error(`Error: File "${input}" not found`);
      process.exit(1);
    }
    data = fs.readFileSync(input);
  } else {
    data = Buffer.from(input, 'utf8');
  }
  
  const hash = crypto.createHash('sha1');
  hash.update(data);
  return hash.digest('hex');
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage:');
  console.log('  node generate-sha1.js <string>           # Hash a string');
  console.log('  node generate-sha1.js --file <path>      # Hash a file');
  console.log('');
  console.log('Examples:');
  console.log('  node generate-sha1.js "hello world"');
  console.log('  node generate-sha1.js --file ./package.json');
  process.exit(0);
}

if (args[0] === '--file' || args[0] === '-f') {
  if (args.length < 2) {
    console.error('Error: Please provide a file path');
    process.exit(1);
  }
  const filePath = args[1];
  const fingerprint = generateSHA1(filePath, true);
  console.log(`SHA1 fingerprint: ${fingerprint}`);
  console.log(`File: ${filePath}`);
} else {
  const input = args.join(' ');
  const fingerprint = generateSHA1(input, false);
  console.log(`SHA1 fingerprint: ${fingerprint}`);
  console.log(`Input: ${input}`);
}
