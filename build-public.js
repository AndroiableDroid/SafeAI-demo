const { copyFileSync, mkdirSync } = require('node:fs')

mkdirSync('public', { recursive: true })
for (const file of ['index.html', 'app.js', 'app.css']) {
  copyFileSync(file, 'public/' + file)
}
