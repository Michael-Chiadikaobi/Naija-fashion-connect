const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/naija-fashion-connect")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));
  const vendorSchema = new mongoose.Schema({
  shopName: String,
  email: String,
  phone: String,
  location: String,
  password: String
});

const Vendor = mongoose.model("Vendor", vendorSchema);
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

let vendors = []; // 👈 stays at the top

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  vendor: String,
  image: String
});

const Product = mongoose.model("Product", productSchema);

const orderSchema = new mongoose.Schema({
  items: Array,

  customerName: {
    type: String
  },

  customerPhone: {
    type: String
  },

  customerAddress: {
    type: String
  },

  totalPrice: {
    type: Number
  },

  vendor: {
    type: String
  },

  status: {
    type: String,
    default: "Pending"
  },

  paymentStatus: {
    type: String,
    default: "pending"
  },
  paymentReference: {
  type: String,
  default: ""
  }

}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);


// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});
app.get("/add-product", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "add-product.html"));
});
app.get("/test-product", async (req, res) => {
  const newProduct = new Product({
    name: "Ankara Gown",
    price: 15000,
    vendor: "Grace Fashion",
    image: "https://via.placeholder.com/200"
  });

  await newProduct.save();

  res.send("Product saved!");
});

app.get("/vendor/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "vendor-login.html"));
});

// Signup page
app.get("/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "signup.html"));
});

// Form submission
app.post("/signup", async (req, res) => {
  try {
    const { shopName, email, phone, location, password } = req.body;

    const newVendor = new Vendor({
      shopName,
      email,
      phone,
      location,
      password
    });

    await newVendor.save();

    res.send("Vendor saved to database!");
  } catch (error) {
    console.log(error);
    res.send("Error saving vendor");
  }
});

app.get("/vendor/signup", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "vendor-signup.html"));
});

app.post("/vendor/signup", async (req, res) => {
  const { name, email, password } = req.body;

const newVendor = new Vendor({
  name: name,
  email,
  password
});
  await newVendor.save();

  res.send("Signup successful");
});

app.get("/admin/orders", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "orders.html"));
});

app.get("/api/orders", async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

app.post("/add-product", async (req, res) => {
  const { name, price, image, vendor } = req.body;

  const newProduct = new Product({
    name,
    price,
    image,
    vendor
  });

  await newProduct.save();

  res.send("Product added successfully!");
});

// 👇 ADD IT RIGHT HERE (with other routes)
app.get("/vendors", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "vendors.html"));
});

app.get("/api/vendors", async (req, res) => {
  const vendors = await Vendor.find();
  res.json(vendors);
});
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find();
    console.log("Products from DB:", products);
    res.json(products);
  } catch (err) {
    console.error(err);
    res.send("Error loading products");
  }
});

app.get("/products", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "products.html"));
});
app.get("/test-product", async (req, res) => {
  try {
    const newProduct = new Product({
      name: "Test Shirt",
      price: 5000,
      vendor: "Buddy Store"
    });

    await newProduct.save();

    res.send("Product saved!");
  } catch (err) {
    console.error(err);
    res.send("Error saving product");
  }
});

app.get("/add-product", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "add-product.html"));
});

app.post("/add-product", async (req, res) => {
  const { name, price, vendor, image } = req.body;

  const newProduct = new Product({
    name,
    price,
    vendor,
    image
  });

  await newProduct.save();

  res.redirect("/products");
});

app.post("/checkout", async (req, res) => {
  try {
    const {
      cart,
      customerName,
      customerPhone,
      customerAddress
    } = req.body;

    const totalPrice = cart.reduce(
      (sum, item) => sum + item.price,
      0
    );

    const vendor = cart[0]?.vendor

    const paymentReference = "NFC_" + Date.now();

    const order = new Order({
        items: cart,
        customerName,
        customerPhone,
        customerAddress,
        totalPrice,
        vendor,
        status: "Pending",
        paymentStatus: "paid",
        paymentReference: req.body.reference
      });

    await order.save();

    console.log("✅ ORDER SAVED:", order);

    res.send("Order placed successfully");

  } catch (err) {
    console.log("CHECKOUT ERROR:", err);
    res.send("Error placing order");
  }
});

app.get("/cart", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "cart.html"));
});

  app.get("/vendor/:name", async (req, res) => {
  const vendorName = decodeURIComponent(req.params.name);

  const orders = await Order.find({
    vendor: vendorName,
    paymentStatus: "paid"
  });

  let page = `<h1>${vendorName} Orders</h1>`;

  if (orders.length === 0) {
    page += "<p>No orders yet</p>";
  } else {
    orders.forEach(order => {
      page += `
        <div>
          <h3>${order.customerName}</h3>
          <p>${order.customerPhone}</p>
          <p>${order.customerAddress}</p>

          ${order.items.map(item => `
            <p>${item.name} - ₦${item.price}</p>
          `).join("")}

          <p>Status: ${order.status}</p>
        </div>
      `;
    });
  }

  res.send(page);
});

app.put("/orders/:id/deliver", async (req, res) => {
  const { id } = req.params;

  await Order.findByIdAndUpdate(id, {
    status: "Delivered"
  });

  res.send("Order marked as delivered");
});

app.put("/orders/:id/assign", async (req, res) => {
  const { id } = req.params;
  const { vendor } = req.body;

  await Order.findByIdAndUpdate(id, {
    vendor: vendor
  });

  res.send("Vendor assigned successfully");
});

app.post("/vendor/login", async (req, res) => {
  const { email, password } = req.body;

  const vendor = await Vendor.findOne({ email, password });
  console.log(vendor);

  if (!vendor) {
    return res.send("Invalid login");
  }

  res.redirect(`/vendor/${encodeURIComponent(vendor.shopName)}`);
  
});

app.post("/order/complete/:id", async (req, res) => {
  const orderId = req.params.id;

  await Order.findByIdAndUpdate(orderId, {
    status: "Completed"
  });

  res.redirect(req.get("Referrer") || "/");
});

const axios = require("axios");

  // ✅ Payment route
app.post("/pay", async (req, res) => {
  try {
    const { email, amount, reference } = req.body;

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email,
        amount: amount * 100,
        reference: reference,
        callback_url: "http://localhost:3000/verify"
      },
      {
        headers: {
          Authorization: "Bearer sk_test_f4a9c54b1fa962492a5b1bde86324ca7b598c6ec",
          "Content-Type": "application/json"
        }
      }
    );

    res.redirect(response.data.data.authorization_url);

  } catch (err) {
    console.log("PAY ERROR:", err.response?.data || err.message);
    res.send("Payment error");
  }
});


// ✅ VERIFY route (separate)
app.get("/verify", async (req, res) => {
  const reference = req.query.reference;

  try {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: "Bearer sk_test_f4a9c54b1fa962492a5b1bde86324ca7b598c6ec"
        }
      }
    );

    if (response.data.data.status === "success") {

      console.log("✅ PAYMENT VERIFIED");

      const reference = response.data.data.reference;

      const updatedOrder = await Order.findOneAndUpdate(
      { paymentReference: reference },
      { paymentStatus: "paid" },
      { new: true }
    );

      console.log("UPDATED ORDER:", updatedOrder);

      res.send("✅ Payment verified & order updated!");

    } else {
      res.send("❌ Payment not successful");
    }

  } catch (err) {
    console.log("VERIFY ERROR:", err.response?.data || err.message);
    res.send("Verification failed");
  }
  });

app.get("/fix-orders", async (req, res) => {
  await Order.updateMany({}, { paymentStatus: "paid" });
  res.send("Orders updated successfully");
});

// Server start
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});