const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const root = path.resolve(__dirname, '..');
const envPath = path.join(root, '.env');
const outPath = path.join(root, 'proxy.conf.json');

function writeProxy(target) {
  const proxy = {
    "/PIMS": {
      target: target,
      secure: false,
      changeOrigin: true,
      logLevel: 'debug'
    }
  };
  fs.writeFileSync(outPath, JSON.stringify(proxy, null, 2));
}

function main() {
  if (!fs.existsSync(envPath)) {
    console.warn('.env not found, writing default proxy to', outPath);
    writeProxy('http://localhost:8084');
    console.log('Wrote', outPath);
    return;
  }
  const env = dotenv.parse(fs.readFileSync(envPath));
  const backend = env.BACKEND_URL || 'http://localhost:8084';
  writeProxy(backend);
  console.log('Wrote', outPath, { backend });
}

main();
