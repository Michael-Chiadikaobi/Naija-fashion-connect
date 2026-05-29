function displayCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const container = document.getElementById("cartItems");

  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty</p>";
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    total += item.price;

    container.innerHTML += `
      <div style="border:1px solid #ccc; padding:10px; margin:10px;">
        <h3>${item.name}</h3>
        <p>₦${item.price}</p>

        <button onclick="removeItem(${index})">
          Remove
        </button>
      </div>
    `;
  });

  document.getElementById("totalPrice").innerText =
    "Total: ₦" + total;
}

function removeItem(index) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  cart.splice(index, 1);

  localStorage.setItem("cart", JSON.stringify(cart));

}

document.addEventListener("DOMContentLoaded", () => {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const amountInput = document.getElementById("amountInput");
  if (amountInput) {
    amountInput.value = total;
  }
});

  window.checkout = function () {
  console.log("Checkout clicked");

  const name = document.getElementById("customerName").value;
  const phone = document.getElementById("customerPhone").value;
  const address = document.getElementById("customerAddress").value;

  if (!name || !phone || !address) {
    alert("Please fill all details");
    return;
  }

  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  fetch("/checkout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      cart,
      customerName: name,
      customerPhone: phone,
      customerAddress: address
    })
  })
  .then(res => res.text())
  .then(data => {
    alert(data);
  });
};

displayCart();