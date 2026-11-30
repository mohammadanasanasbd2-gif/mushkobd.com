/* Simple JSON-file database (no dependencies). ভবিষ্যতে PostgreSQL/MySQL-এ গেলে শুধু এই ফাইল বদলান — database/schema.sql দেখুন। */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const DB_FILE = path.join(ROOT, 'data', 'db.json');
let db = null;

function seedFromFrontendData() {               // public/js/data/*.js থেকে প্রথমবার ডেটা নেয়
  const sb = { window: null, MB: { data: {} } }; sb.window = sb; vm.createContext(sb);
  for (const f of ['categories', 'products', 'learningPlans', 'courses', 'reviews'])
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'public/js/data', f + '.js'), 'utf8'), sb);
  const d = sb.MB.data;
  return { meta: {}, products: d.products, categories: d.categories, plans: d.plans, courses: d.courses,
           reviews: [], orders: [], customers: [] };
}
function load() {
  if (db) return db;
  try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch (e) { db = seedFromFrontendData(); save(); }
  return db;
}
function save() {                               // atomic write: ফাইল নষ্ট হওয়া ঠেকায়
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const tmp = DB_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db, null, 2)); fs.renameSync(tmp, DB_FILE);
}
module.exports = { load, save };
