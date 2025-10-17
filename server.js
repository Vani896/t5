const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());

const FILE_PATH = "./products.json";

function readProducts() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      fs.writeFileSync(FILE_PATH, JSON.stringify([]));
    }
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
}

app.get("/products", (req, res) => {
  const products = readProducts();
  res.json(products);
});

app.get("/products/instock", (req, res) => {
  const products = readProducts();
  const instock = products.filter((p) => p.inStock === true);
  res.json(instock);
});

app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || typeof price !== "number" || typeof inStock !== "boolean") {
    return res.status(400).json({ error: "Invalid input data" });
  }

  const products = readProducts();
  const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});

app.put("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const index = products.findIndex((p) => p.id === productId);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (name !== undefined) products[index].name = name;
  if (price !== undefined) products[index].price = price;
  if (inStock !== undefined) products[index].inStock = inStock;

  writeProducts(products);
  res.json(products[index]);
});

app.delete("/products/:id", (req, res) => {
  const productId = parseInt(req.params.id);
  const products = readProducts();

  const index = products.findIndex((p) => p.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }

  const deletedProduct = products.splice(index, 1);
  writeProducts(products);

  res.json({ message: "Product deleted successfully", deletedProduct });
});

app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
