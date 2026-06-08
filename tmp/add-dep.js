const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('/expo-project/package.json', 'utf8'));
pkg.dependencies['expo-notifications'] = '~0.32.17';
const sorted = {};
Object.keys(pkg.dependencies).sort().forEach(k => sorted[k] = pkg.dependencies[k]);
pkg.dependencies = sorted;
fs.writeFileSync('/expo-project/package.json', JSON.stringify(pkg, null, 2) + '\n');
console.log('Done. expo-notifications added.');
