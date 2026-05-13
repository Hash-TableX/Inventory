const fs = require('fs');
const { execSync } = require('child_process');

try {
  if (!fs.existsSync('public')) {
    fs.mkdirSync('public');
  }
  execSync('tar -czvf public/source-code.tar.gz --exclude=node_modules --exclude=.next --exclude=public/source-code.tar.gz .');
  console.log('Archive created successfully');
} catch (e) {
  console.error('Error creating archive:', e);
}
