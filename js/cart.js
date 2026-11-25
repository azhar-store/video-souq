(function () {
  const STORAGE_KEY = "video-souq-cart";

  function readCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function writeCart(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadges();
  }

  function addItem(product) {
    const items = readCart();
    const existing = items.find(function (item) {
      return item.id === product.id;
    });

    if (existing) {
      existing.qty += 1;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        store: product.store,
        price: product.price,
        qty: 1,
      });
    }

    writeCart(items);
    return items;
  }

  function setQty(id, qty) {
    let items = readCart();
    if (qty <= 0) {
      items = items.filter(function (item) {
        return item.id !== id;
      });
    } else {
      items.forEach(function (item) {
        if (item.id === id) item.qty = qty;
      });
    }
    writeCart(items);
    return items;
  }

  function removeItem(id) {
    const items = readCart().filter(function (item) {
      return item.id !== id;
    });
    writeCart(items);
    return items;
  }

  function clearCart() {
    writeCart([]);
  }

  function countItems() {
    return readCart().reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function totalPrice() {
    return readCart().reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
  }

  function formatMoney(amount) {
    return amount.toLocaleString("ar-SA") + " ر.س";
  }

  function updateBadges() {
    const count = countItems();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = String(count);
      el.hidden = count === 0;
    });
  }

  document.addEventListener("DOMContentLoaded", updateBadges);

  window.Cart = {
    read: readCart,
    add: addItem,
    setQty: setQty,
    remove: removeItem,
    clear: clearCart,
    count: countItems,
    total: totalPrice,
    formatMoney: formatMoney,
    updateBadges: updateBadges,
  };
})();
