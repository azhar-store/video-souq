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

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = String(total % 60).padStart(2, "0");
    return mins + ":" + secs;
  }

  function setProgress(bar, value, duration) {
    const safeDuration = duration > 0 && isFinite(duration) ? duration : 0;
    const percent = safeDuration ? (value / safeDuration) * 100 : 0;
    bar.value = String(value);
    bar.max = String(safeDuration || 1);
    bar.style.setProperty("--progress", percent + "%");
  }

  function bindProgress(video, slide) {
    const bar = slide.querySelector(".video-progress-bar");
    const currentEl = slide.querySelector("[data-current-time]");
    const durationEl = slide.querySelector("[data-duration]");
    let dragging = false;

    function refresh() {
      const duration = video.duration;
      durationEl.textContent = formatTime(duration);
      if (!dragging) {
        setProgress(bar, video.currentTime || 0, duration);
        currentEl.textContent = formatTime(video.currentTime);
      }
    }

    function seekFromBar() {
      const duration = video.duration;
      if (!duration || !isFinite(duration)) return;
      video.currentTime = Number(bar.value);
      currentEl.textContent = formatTime(video.currentTime);
      setProgress(bar, video.currentTime, duration);
    }

    video.addEventListener("loadedmetadata", refresh);
    video.addEventListener("durationchange", refresh);
    video.addEventListener("timeupdate", refresh);

    bar.addEventListener("pointerdown", function (event) {
      event.stopPropagation();
      dragging = true;
    });
    bar.addEventListener("pointerup", function () {
      dragging = false;
      seekFromBar();
    });
    bar.addEventListener("input", function () {
      dragging = true;
      const duration = video.duration;
      currentEl.textContent = formatTime(Number(bar.value));
      setProgress(bar, Number(bar.value), duration);
    });
    bar.addEventListener("change", function () {
      dragging = false;
      seekFromBar();
    });
    ["click", "touchstart", "touchmove", "pointerdown"].forEach(function (type) {
      slide.querySelector(".video-progress").addEventListener(
        type,
        function (event) {
          event.stopPropagation();
        },
        { passive: true }
      );
    });
  }

  function createSlide(product) {
    const slide = document.createElement("article");
    slide.className = "slide";
    slide.dataset.id = product.id;

    slide.style.backgroundImage = "url('" + product.poster + "')";

    slide.innerHTML =
      '<video class="slide-video" playsinline muted loop preload="auto" poster="' +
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
      '<div class="video-progress">' +
      '<div class="video-progress-times">' +
      '<span data-current-time>0:00</span>' +
      '<span data-duration>0:00</span>' +
      "</div>" +
      '<input class="video-progress-bar" type="range" min="0" max="1" step="0.05" value="0" aria-label="شريط تقدم الفيديو">' +
      "</div>" +
      '<button class="add-btn" type="button">أضف للسلة</button>' +
      "</div>";

    const video = slide.querySelector(".slide-video");
    bindProgress(video, slide);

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
