const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const root = path.resolve(__dirname, '..');
const envPath = path.join(root, '.env');
const outPath = path.join(root, 'src', 'assets', 'env-config.json');

function main() {
  if (!fs.existsSync(envPath)) {
    console.warn('.env not found, skipping env generation');
    return;
  }
  const env = dotenv.parse(fs.readFileSync(envPath));
  const config = {
    backendUrl: env.BACKEND_URL || ''
  };
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(config, null, 2));
  console.log('Wrote', outPath, config);
}

main();
