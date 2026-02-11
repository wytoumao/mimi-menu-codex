import { promises as fs } from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const menuPath = path.join(dataDir, 'menu.json');
const orderPath = path.join(dataDir, 'orders.json');

async function ensureFile(filePath, fallback) {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, JSON.stringify(fallback, null, 2), 'utf8');
  }
}

export async function readMenu() {
  await ensureFile(menuPath, []);
  const content = await fs.readFile(menuPath, 'utf8');
  return JSON.parse(content || '[]');
}

export async function writeMenu(menu) {
  await fs.writeFile(menuPath, JSON.stringify(menu, null, 2), 'utf8');
}

export async function readOrders() {
  await ensureFile(orderPath, []);
  const content = await fs.readFile(orderPath, 'utf8');
  return JSON.parse(content || '[]');
}

export async function writeOrders(orders) {
  await fs.writeFile(orderPath, JSON.stringify(orders, null, 2), 'utf8');
}

export function adminAuthorized(cookieStore) {
  return cookieStore.get('admin_auth')?.value === 'ok';
}
