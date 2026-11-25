(function () {
  const list = document.getElementById("cart-list");
  const empty = document.getElementById("empty");
  const summary = document.getElementById("summary");
  const totalEl = document.getElementById("total");
  const checkoutBtn = document.getElementById("checkout");
  const dialog = document.getElementById("done-dialog");
  const closeDialog = document.getElementById("close-dialog");

  function render() {
    const items = window.Cart.read();
    list.innerHTML = "";

    if (items.length === 0) {
      empty.hidden = false;
      summary.hidden = true;
      return;
    }

    س
    empty.hidden = true;
    summary.hidden = false;
    totalEl.textContent = window.Cart.formatMoney(window.Cart.total());

    items.forEach(function (item) {
      const row = document.createElement("article");
      row.className = "cart-item";
      row.innerHTML =
        '<div class="cart-item-text">' +
        '<h2>' +
        item.name +
        "</h2>" +
        '<p>' +
        item.store +
        "</p>" +
        '<p class="cart-item-price">' +
        window.Cart.formatMoney(item.price) +
        "</p>" +
        "</div>" +
        '<div class="qty-box">' +
        '<button type="button" data-action="minus" aria-label="إنقاص الكمية">−</button>' +
        "<span>" +
        item.qty +
        "</span>" +
        '<button type="button" data-action="plus" aria-label="زيادة الكمية">+</button>' +
        "</div>" +
        '<button class="remove-btn" type="button">حذف</button>';

      row.querySelector('[data-action="minus"]').addEventListener("click", function () {
        window.Cart.setQty(item.id, item.qty - 1);
        render();
      });
      row.querySelector('[data-action="plus"]').addEventListener("click", function () {
        window.Cart.setQty(item.id, item.qty + 1);
        render();
      });
      row.querySelector(".remove-btn").addEventListener("click", function () {
        window.Cart.remove(item.id);
        render();
      });

      list.appendChild(row);
    });
  }

  checkoutBtn.addEventListener("click", function () {
    if (window.Cart.count() === 0) return;
    window.Cart.clear();
    render();
    dialog.showModal();
  });

  closeDialog.addEventListener("click", function () {
    dialog.close();
    window.location.href = "index.html";
  });

  render();
})();
