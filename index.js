let fetchFn = globalThis.fetch;

if (!fetchFn) {
  try {
    const mod = await import('node-fetch');
    fetchFn = mod.default;
  } catch (err) {
    console.error('fetch no disponible. Instalá node-fetch con: npm install node-fetch@3');
    process.exit(1);
  }
}

const BASE_URL = 'https://fakestoreapi.com';
const [, , methodRaw, resourceRaw, ...restArgs] = process.argv;
const method = methodRaw ? methodRaw.toUpperCase() : null;
const resource = resourceRaw || '';

async function getAllProducts() {
  const res = await fetchFn(`${BASE_URL}/products`);
  const data = await res.json();
  return data;
}

async function getProductById(id) {
  const res = await fetchFn(`${BASE_URL}/products/${id}`);
  const data = await res.json();
  return data;
}

async function createProduct(payload) {
  const res = await fetchFn(`${BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  return data;
}

async function deleteProductById(id) {
  const res = await fetchFn(`${BASE_URL}/products/${id}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  return data;
}

async function main() {
  try {
    if (method === 'GET' && resource === 'products') {
      const products = await getAllProducts();
      console.log(products);
      return;
    }

    if (method === 'GET' && resource.startsWith('products/')) {
      const id = resource.split('/')[1];
      const product = await getProductById(id);
      console.log(product);
      return;
    }

    if (method === 'POST' && resource === 'products') {
      const [title, price, category] = restArgs;
      if (!title || !price || !category) {
        console.log('Faltan parámetros: <title> <price> <category>');
        return;
      }
      const payload = { title, price: Number(price), category };
      const created = await createProduct(payload);
      console.log(created);
      return;
    }

    if (method === 'DELETE' && resource.startsWith('products/')) {
      const id = resource.split('/')[1];
      const deleted = await deleteProductById(id);
      console.log(deleted);
      return;
    }

    console.log('Comando no reconocido.');
  } catch (err) {
    console.error('Error:', err.message);
  }
}

await main();
