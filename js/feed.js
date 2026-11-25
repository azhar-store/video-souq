(function () {
  const feed = document.getElementById("feed");
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 1800);
  }

  function createSlide(product) {
    const slide = document.createElement("article");
    slide.className = "slide";
    slide.dataset.id = product.id;

    slide.style.backgroundImage = "url('" + product.poster + "')";

    slide.innerHTML =
      '<video class="slide-video" playsinline muted loop preload="metadata" poster="' +
      product.poster +
      '" src="' +
      product.video +
      '"></video>' +
      '<div class="slide-shade"></div>' +
      '<div class="slide-info">' +
      '<p class="slide-store">' +
      product.store +
      "</p>" +
      '<h2 class="slide-name">' +
      product.name +
      "</h2>" +
      '<p class="slide-price">' +
      window.Cart.formatMoney(product.price) +
      "</p>" +
      '<button class="add-btn" type="button">أضف للسلة</button>' +
      "</div>";

    slide.querySelector(".add-btn").addEventListener("click", function () {
      window.Cart.add(product);
      showToast("تمت إضافة المنتج إلى السلة");
    });

    return slide;
  }

  window.PRODUCTS.forEach(function (product) {
    feed.appendChild(createSlide(product));
  });

  const videos = Array.from(document.querySelectorAll(".slide-video"));

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        const video = entry.target.querySelector(".slide-video");
        if (!video) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
          video.play().catch(function () {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: [0.65] }
  );

  document.querySelectorAll(".slide").forEach(function (slide) {
    observer.observe(slide);
  });

  if (videos[0]) {
    videos[0].play().catch(function () {});
  }
})();
