const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory storage (resets when the server restarts)
let products = [];
let nextId = 1;

// Returns an error message, or null if the data is valid.
// partial = true allows updating only some fields.
function validate(body, partial = false) {
  const { name, price } = body;

  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return 'name is required and must be a non-empty string';
    }
  }
  if (!partial || price !== undefined) {
    if (typeof price !== 'number' || price < 0) {
      return 'price is required and must be a number of 0 or more';
    }
  }
  return null;
}

const findProduct = (id) => products.find((p) => p.id === Number(id));

// Create a product
app.post('/products', (req, res) => {
  const body = req.body || {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });

  const product = {
    id: nextId++,
    name: body.name.trim(),
    price: body.price,
    description: body.description || '',
  };
  products.push(product);
  res.status(201).json(product);
});

// Get all products
app.get('/products', (req, res) => {
  res.json(products);
});

// Get a product by ID
app.get('/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// Update a product
app.put('/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const body = req.body || {};
  const error = validate(body, true);
  if (error) return res.status(400).json({ error });

  const { name, price, description } = body;
  if (name !== undefined) product.name = name.trim();
  if (price !== undefined) product.price = price;
  if (description !== undefined) product.description = description;
  res.json(product);
});

// Delete a product
app.delete('/products/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  products.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});