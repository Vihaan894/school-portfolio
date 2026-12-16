// Phone menu button and highlighting the current page in the menu.
document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".menu-toggle");
  var links = document.querySelector(".nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var isOpen = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    if (a.getAttribute("href") === page) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  // Smooth fade-in as each part of the page scrolls into view.
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var items = document.querySelectorAll(
      "main > section, main > .btn-row, .card, .step, details, .timeline li, .split > img"
    );
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (el, i) {
      el.classList.add("reveal");
      // small stagger for items that sit side by side
      el.style.transitionDelay = (el.matches(".card, .step, .timeline li") ? (i % 4) * 0.08 : 0) + "s";
      observer.observe(el);
    });
  }

  // Typing effect: types and deletes each word in turn.
  var typer = document.querySelector(".typer");
  if (typer && !reduce) {
    var words = typer.dataset.words.split("|");
    var w = 0, len = words[0].length, deleting = true;
    var tick = function () {
      var word = words[w];
      typer.textContent = word.slice(0, len);
      var wait = deleting ? 45 : 85;
      if (!deleting && len === word.length) { deleting = true; wait = 1600; }
      else if (deleting && len === 0) { deleting = false; w = (w + 1) % words.length; wait = 300; }
      else { len += deleting ? -1 : 1; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 1800);
  }

  // 3D tilt on cards when hovering with a mouse (not on touch screens).
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card, .step").forEach(function (card) {
      card.classList.add("tilt");
      var frame = null;
      card.addEventListener("pointermove", function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          card.classList.add("tilting");
          card.style.transitionDelay = "0s";
          card.style.transform = "perspective(800px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
        });
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("tilting");
        card.style.transform = "";
      });
    });
  }
});
