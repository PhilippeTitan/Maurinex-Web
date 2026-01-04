const fs = require('fs');
const path = require('path');
const fp = path.join(__dirname, '..', 'consolidated (concept).html');
const s = fs.readFileSync(fp, 'utf8');
const opens = [];
for (let i = 0; i < s.length; i++) {
	const ch = s[i];
	if (ch === '{') opens.push(i);
	else if (ch === '}') opens.pop();
}
console.log('OPEN', (s.match(/{/g)||[]).length);
console.log('CLOSE', (s.match(/}/g)||[]).length);
if (opens.length) {
	const pos = opens[opens.length-1];
	const upTo = s.slice(0, pos);
	const lines = upTo.split(/\r?\n/);
	const line = lines.length;
	const col = lines[lines.length-1].length + 1;
	console.log('UNMATCHED_OPEN_AT', line, col);
	const allLines = s.split(/\r?\n/);
	const start = Math.max(0, line-3);
	const end = Math.min(allLines.length, line+2);
	for (let i=start;i<end;i++) console.log((i+1)+':', allLines[i]);
}
