const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\karti\\Desktop\\next js\\dunetrip\\apps\\admin\\app\\transfers\\page.tsx', 'utf8');

let stack = [];
let line = 1;
let col = 1;

for (let i = 0; i < content.length; i++) {
  const char = content[i];
  if (char === '\n') { line++; col = 1; }
  else { col++; }

  if (char === '{' || char === '(' || char === '[') {
    stack.push({ char, line, col });
  } else if (char === '}' || char === ')' || char === ']') {
    const last = stack.pop();
    if (!last) {
      console.log(`Unmatched close ${char} at line ${line}, col ${col}`);
      continue;
    }
    const pairs = { '}': '{', ')': '(', ']': '[' };
    if (last.char !== pairs[char]) {
      console.log(`Mismatch: found ${char} at line ${line}, col ${col} but expected close for ${last.char} from line ${last.line}, col ${last.col}`);
    }
  }
}

while (stack.length > 0) {
  const last = stack.pop();
  console.log(`Unclosed ${last.char} from line ${last.line}, col ${last.col}`);
}
