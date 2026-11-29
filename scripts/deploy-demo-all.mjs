import { execSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const cleanCwd = os.tmpdir();
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '01433201b2517ef91a01eedda9781f53';
const env = { ...process.env, CLOUDFLARE_ACCOUNT_ID: ACCOUNT_ID, CI: 'true' };
delete env.CLOUDFLARE_API_TOKEN;

function run(cmd, cwd = cleanCwd, input = undefined) {
  return execSync(cmd, {
    cwd,
    env,
    input,
    encoding: 'utf8',
    stdio: input ? ['pipe', 'pipe', 'pipe'] : ['ignore', 'pipe', 'pipe'],
  });
}

function runLive(cmd, cwd = rootDir, extraEnv = {}) {
  execSync(cmd, { cwd, env: { ...env, ...extraEnv }, stdio: 'inherit' });
}

const DEMO_DBS = {
  'musicgear-demo-user-svc': process.env.DEMO_USER_DB,
  'musicgear-demo-product-svc': process.env.DEMO_PRODUCT_DB,
  'musicgear-demo-inventory-svc': process.env.DEMO_INVENTORY_DB,
  'musicgear-demo-cart-svc': process.env.DEMO_CART_DB,
  'musicgear-demo-order-svc': process.env.DEMO_ORDER_DB,
  'musicgear-demo-payment-svc': process.env.DEMO_PAYMENT_DB,
  'musicgear-demo-notification-svc': process.env.DEMO_NOTIFICATION_DB,
  'musicgear-demo-report-svc': process.env.DEMO_REPORT_DB,
};

async function main() {
  console.log('\n🚀 Deploying MusicGear Demo Backend Stack (10 Workers)...\n');

  const configs = {
    'services/user-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-user-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      define: { 'import.meta.url': '"file:///worker"' },
      rules: [{ type: 'CompiledWasm', globs: ['**/*.wasm'], fallthrough: true }],
      compatibility_flags: ['nodejs_compat'],
      vars: {
        KINDE_DOMAIN: 'https://musicgear.kinde.com',
        KINDE_M2M_CLIENT_ID: 'e3315944b8d34ba4b8f94cca134a32e0',
      },
    },
    'services/notification-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-notification-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
    },
    'services/report-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-report-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
    },
    'services/product-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-product-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
      vars: {
        QSTASH_URL: 'https://qstash-us-east-1.upstash.io',
        INVENTORY_SVC_URL: 'https://musicgear-demo-inventory-svc.cafe-translate.workers.dev',
      },
    },
    'services/inventory-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-inventory-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
      vars: {
        QSTASH_URL: 'https://qstash-us-east-1.upstash.io',
        NOTIFICATION_SVC_URL: 'https://musicgear-demo-notification-svc.cafe-translate.workers.dev',
        REPORT_SVC_URL: 'https://musicgear-demo-report-svc.cafe-translate.workers.dev',
        PRODUCT_SVC_URL: 'https://musicgear-demo-product-svc.cafe-translate.workers.dev',
      },
      services: [{ binding: 'PRODUCT_SVC', service: 'musicgear-demo-product-svc' }],
    },
    'services/cart-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-cart-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
    },
    'services/order-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-order-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
      services: [
        { binding: 'CART_SVC', service: 'musicgear-demo-cart-svc' },
        { binding: 'INVENTORY_SVC', service: 'musicgear-demo-inventory-svc' },
        { binding: 'USER_SVC', service: 'musicgear-demo-user-svc' },
      ],
    },
    'services/payment-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-payment-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      compatibility_flags: ['nodejs_compat'],
      services: [
        { binding: 'ORDER_SVC', service: 'musicgear-demo-order-svc' },
        { binding: 'PRODUCT_SVC', service: 'musicgear-demo-product-svc' },
      ],
    },
    'services/auth-svc/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-auth-svc',
      main: 'src/index.js',
      compatibility_date: '2026-06-21',
      vars: {
        KINDE_DOMAIN: 'https://musicgear.kinde.com',
        KINDE_CLIENT_ID: 'ed22eb113b904bec84191ea3486b9722',
        AUTH_CALLBACK_URI: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev/auth/callback',
        ALLOWED_REDIRECT_ORIGINS:
          'https://musicgear-demo-web.cafe-translate.workers.dev,https://musicgear-demo-admin.cafe-translate.workers.dev,https://musicgear-demo-staff.cafe-translate.workers.dev',
        PORTAL_WEB_URL: 'https://musicgear-demo-web.cafe-translate.workers.dev',
        PORTAL_ADMIN_URL: 'https://musicgear-demo-admin.cafe-translate.workers.dev',
        PORTAL_STAFF_URL: 'https://musicgear-demo-staff.cafe-translate.workers.dev',
      },
    },
    'services/api-gateway/wrangler.demo.jsonc': {
      $schema: 'node_modules/wrangler/config-schema.json',
      name: 'musicgear-demo-api-gateway',
      main: 'src/index.js',
      compatibility_date: '2026-06-20',
      compatibility_flags: ['global_fetch_strictly_public'],
      services: [
        { binding: 'AUTH_SVC', service: 'musicgear-demo-auth-svc' },
        { binding: 'USER_SVC', service: 'musicgear-demo-user-svc' },
        { binding: 'PRODUCT_SVC', service: 'musicgear-demo-product-svc' },
        { binding: 'PAYMENT_SVC', service: 'musicgear-demo-payment-svc' },
        { binding: 'ORDER_SVC', service: 'musicgear-demo-order-svc' },
        { binding: 'CART_SVC', service: 'musicgear-demo-cart-svc' },
        { binding: 'NOTIFICATION_SVC', service: 'musicgear-demo-notification-svc' },
        { binding: 'REPORT_SVC', service: 'musicgear-demo-report-svc' },
        { binding: 'INVENTORY_SVC', service: 'musicgear-demo-inventory-svc' },
      ],
    },
    'apps/web/wrangler.demo.jsonc': {
      name: 'musicgear-demo-web',
      main: '.open-next/worker.js',
      compatibility_date: '2025-05-05',
      compatibility_flags: ['nodejs_compat', 'global_fetch_strictly_public'],
      keep_names: false,
      assets: { binding: 'ASSETS', directory: '.open-next/assets' },
      vars: {
        NEXT_PUBLIC_DEMO_MODE: 'true',
        NEXT_PUBLIC_AUTH_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        NEXT_PUBLIC_API_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        NEXT_PUBLIC_KINDE_ISSUER_URL: 'https://musicgear.kinde.com',
        NEXT_PUBLIC_KINDE_CLIENT_ID: 'ed22eb113b904bec84191ea3486b9722',
        AUTH_URL: 'https://musicgear-demo-web.cafe-translate.workers.dev',
        NEXTAUTH_URL: 'https://musicgear-demo-web.cafe-translate.workers.dev',
        NEXT_PRIVATE_MINIMAL_MODE: '1',
      },
    },
    'apps/staff/wrangler.demo.jsonc': {
      name: 'musicgear-demo-staff',
      main: '.open-next/worker.js',
      compatibility_date: '2025-05-05',
      compatibility_flags: ['nodejs_compat', 'global_fetch_strictly_public'],
      keep_names: false,
      assets: { binding: 'ASSETS', directory: '.open-next/assets' },
      vars: {
        NEXT_PUBLIC_DEMO_MODE: 'true',
        NEXT_PUBLIC_AUTH_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        NEXT_PUBLIC_API_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        AUTH_URL: 'https://musicgear-demo-staff.cafe-translate.workers.dev',
        NEXTAUTH_URL: 'https://musicgear-demo-staff.cafe-translate.workers.dev',
        NEXT_PRIVATE_MINIMAL_MODE: '1',
      },
    },
    'apps/admin/wrangler.demo.jsonc': {
      name: 'musicgear-demo-admin',
      main: '.open-next/worker.js',
      compatibility_date: '2025-05-05',
      compatibility_flags: ['nodejs_compat', 'global_fetch_strictly_public'],
      keep_names: false,
      assets: { binding: 'ASSETS', directory: '.open-next/assets' },
      vars: {
        NEXT_PUBLIC_DEMO_MODE: 'true',
        NEXT_PUBLIC_AUTH_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        NEXT_PUBLIC_API_URL: 'https://musicgear-demo-api-gateway.cafe-translate.workers.dev',
        AUTH_URL: 'https://musicgear-demo-admin.cafe-translate.workers.dev',
        NEXTAUTH_URL: 'https://musicgear-demo-admin.cafe-translate.workers.dev',
        NEXT_PRIVATE_MINIMAL_MODE: '1',
      },
    },
  };

  for (const [relPath, cfg] of Object.entries(configs)) {
    fs.writeFileSync(path.join(rootDir, relPath), JSON.stringify(cfg, null, 2) + '\n');
  }
  console.log('✓ Wrote 13 wrangler.demo.jsonc files\n');

  const deployOrder = [
    'services/user-svc',
    'services/notification-svc',
    'services/report-svc',
    'services/product-svc',
    'services/inventory-svc',
    'services/cart-svc',
    'services/order-svc',
    'services/payment-svc',
    'services/auth-svc',
    'services/api-gateway',
  ];

  for (const dir of deployOrder) {
    console.log(`🚀 Deploying ${dir}...`);
    runLive('npx --yes wrangler deploy -c wrangler.demo.jsonc', path.join(rootDir, dir));
  }

  for (const [svcName, dbUrl] of Object.entries(DEMO_DBS)) {
    if (!dbUrl) continue;
    console.log(`🔐 Setting DATABASE_URL on ${svcName}...`);
    run(`npx --yes wrangler secret put DATABASE_URL --name ${svcName}`, cleanCwd, dbUrl);
  }

  const jwtSecret = crypto.randomBytes(32).toString('base64');
  for (const svc of ['musicgear-demo-auth-svc', 'musicgear-demo-user-svc', 'musicgear-demo-api-gateway']) {
    console.log(`🔐 Setting JWT_SECRET on ${svc}...`);
    run(`npx --yes wrangler secret put JWT_SECRET --name ${svc}`, cleanCwd, jwtSecret);
  }

  console.log('\n🎉 All 10 MusicGear Demo backend Workers deployed & wired to Demo NeonDB branches!\n');
}

main().catch((err) => {
  console.error('❌ MusicGear Demo deploy failed:', err.message || err);
  process.exit(1);
});
