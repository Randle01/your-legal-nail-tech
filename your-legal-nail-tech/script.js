/* =====================================================
   YOUR LEGAL NAIL TECH – script.js
   One script shared by all four pages.
   Sections:
   1. Services data (edit this to change the menu!)
   2. renderServices(services)
   3. Booking form helpers
   4. Mobile menu, sticky header and scroll reveal
   5. saveMessages() – handles BOTH forms
   6. Start-up code
   ===================================================== */

/* ---------- 1. SERVICES DATA ---------- */

// Change this symbol to match your currency (e.g. "£", "€", "Le", "₦")
const currency = "Le";

// To ADD a service: copy one block, paste it, change the text.
// To REMOVE a service: delete its block.
// To CHANGE a price: edit the number.
// "featured: true" makes a service appear in the Featured Services on the homepage.
// "image" is the photo shown on the card (a file inside the images folder).
// "imageAlt" describes that photo for screen readers. Update it when you swap the photo.
const services = [
  {
    name: "Acrylic Nails",
    description: "Strong, long-lasting acrylic full sets sculpted to your preferred length and shape.",
    price: 450,
    featured: true,
    image: "acrylic-nails.jpeg",
    imageAlt: "Long blush pink acrylic coffin nails with a glossy finish"
  },
  {
    name: "Gel Nails",
    description: "A glossy, chip-resistant gel polish finish that lasts for weeks.",
    price: 350,
    featured: true,
    image: "gel-nails.jpeg",
    imageAlt: "Glossy deep berry gel polish on oval nails"
  },
  {
    name: "Manicure",
    description: "Nail shaping, cuticle care, a relaxing hand massage and your choice of polish.",
    price: 250,
    featured: false,
    image: "manicure.jpeg",
    imageAlt: "A natural nude manicure on short square nails"
  },
  {
    name: "Pedicure",
    description: "A soothing foot soak, exfoliation, nail care and polish for happy, pretty toes.",
    price: 300,
    featured: false,
    image: "pedicure.jpeg",
    imageAlt: "Pink pedicure polish on freshly painted toenails"
  },
  {
    name: "Nail Art",
    description: "Hand-painted designs, gems, chrome, glitter and more. Bring your inspiration!",
    price: 450,
    featured: true,
    image: "nail-art.jpeg",
    imageAlt: "Almond nails with hand-painted gold line nail art"
  },
  {
    name: "Nail Extensions",
    description: "Add length with tips or builder gel in any shape: square, almond, coffin and more.",
    price: 400,
    featured: false,
    image: "nail-extensions.jpeg",
    imageAlt: "Long almond nail extensions with a blush to rose gold ombré"
  }
];

// Keys used to save data in the browser's localStorage
const BOOKINGS_KEY = "ylnt_bookings";
const MESSAGES_KEY = "ylnt_messages";

/* ---------- 2. renderServices(services) ---------- */

// Builds one card for every service in the array and puts the cards
// inside the element that has id="services-container".
// Used on the services page (all services) and the homepage (featured only).
function renderServices(services) {
  const container = document.getElementById("services-container");

  // If this page has no services container, do nothing.
  if (!container) {
    return;
  }

  // Clear the container first so cards are never added twice.
  container.innerHTML = "";

  services.forEach(function (service) {
    const card = document.createElement("article");
    card.className = "service-card";

    // The Book button sends the service name to the booking page,
    // which uses it to pre-select the service in the dropdown.
    card.innerHTML =
      '<div class="service-media">' +
        '<img src="images/' + service.image + '" alt="' + service.imageAlt + '" width="800" height="1000" loading="lazy">' +
      "</div>" +
      '<div class="service-body">' +
        "<h3>" + service.name + "</h3>" +
        '<p class="service-description">' + service.description + "</p>" +
        '<div class="service-footer">' +
          '<p class="service-price">' + currency + service.price + "</p>" +
          '<a class="btn btn-primary btn-sm" href="booking.html?service=' +
          encodeURIComponent(service.name) +
          '">Book Now</a>' +
        "</div>" +
      "</div>";

    container.appendChild(card);
  });
}

/* ---------- 3. BOOKING FORM HELPERS ---------- */

// Fills the "Preferred Nail Service" dropdown from the services array,
// so the dropdown and the services page always match.
function populateServiceDropdown(services) {
  const select = document.getElementById("service");
  if (!select) {
    return;
  }

  services.forEach(function (service) {
    const option = document.createElement("option");
    option.value = service.name;
    option.textContent = service.name + " (" + currency + service.price + ")";
    select.appendChild(option);
  });

  // If the visitor came from a "Book This Service" button, pre-select it.
  const requested = new URLSearchParams(window.location.search).get("service");
  if (requested) {
    select.value = requested;
  }
}

// Returns today's date as "YYYY-MM-DD" (the format date inputs use).
function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return today.getFullYear() + "-" + month + "-" + day;
}

// Stops visitors from picking a date in the past.
function setMinimumDate() {
  const dateInput = document.getElementById("date");
  if (dateInput) {
    dateInput.min = getTodayString();
  }
}

// Shows a success or error message in a status box.
// "type" is either "success" or "error" (these match classes in style.css).
function showStatus(element, type, message) {
  element.className = "form-status " + type;
  element.textContent = message;
}

// Hides the booking form and shows the thank-you card instead.
function showBookingConfirmation(booking) {
  const formSection = document.getElementById("booking-form-section");
  const confirmation = document.getElementById("booking-confirmation");
  const details = document.getElementById("confirmation-details");

  // Build a short summary. textContent is used so typed text is shown safely.
  const lines = [
    "Name: " + booking.name,
    "Service: " + booking.service,
    "Date: " + booking.date,
    "Time: " + booking.time
  ];

  details.innerHTML = "";
  lines.forEach(function (line) {
    const item = document.createElement("li");
    item.textContent = line;
    details.appendChild(item);
  });

  formSection.hidden = true;
  confirmation.hidden = false;

  // Move focus to the heading so screen readers announce the message.
  const heading = document.getElementById("confirmation-heading");
  heading.focus();
  confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Saves one record into a list stored in localStorage.
// Returns true if it worked, false if the browser blocked storage.
function saveToLocalStorage(key, record) {
  try {
    const existing = JSON.parse(localStorage.getItem(key)) || [];
    existing.push(record);
    localStorage.setItem(key, JSON.stringify(existing));
    return true;
  } catch (error) {
    console.error("Could not save to localStorage:", error);
    return false;
  }
}

/* ---------- 4. MOBILE MENU, STICKY HEADER AND SCROLL REVEAL ---------- */

function setupMobileMenu() {
  const button = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");

  if (!button || !nav) {
    return;
  }

  function closeMenu() {
    nav.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  }

  // Open or close when the hamburger button is clicked.
  button.addEventListener("click", function () {
    const isOpen = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  // Close the menu after choosing a link.
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  // Close the menu with the Escape key.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

// On the homepage the header sits transparently over the hero photo.
// This adds the "is-scrolled" class once the page is scrolled, so the header turns solid black.
function setupHeaderScroll() {
  const header = document.getElementById("site-header");
  if (!header) {
    return;
  }

  function update() {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }

  update();
  window.addEventListener("scroll", update, { passive: true });
}

// Makes sections and cards fade up gently as they scroll into view.
// If the browser does not support IntersectionObserver, everything simply stays visible.
function setupReveal() {
  if (!("IntersectionObserver" in window)) {
    return;
  }

  // Skip the animation for visitors who prefer reduced motion.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll("[data-reveal], .service-card, .tile").forEach(function (element, index) {
    element.classList.add("reveal");
    // small stagger so neighbouring cards do not all appear at the same moment
    element.style.transitionDelay = (index % 3) * 0.08 + "s";
    observer.observe(element);
  });
}

/* ---------- 5. saveMessages() ---------- */

// Handles the submit event of BOTH the booking form and the contact form.
// It checks form.id to know which form was submitted.
//
// IMPORTANT: localStorage keeps data only in THIS visitor's browser.
// Nothing is sent to the business owner. A real website would need a
// backend (or a form service) to receive bookings.
function saveMessages(event) {
  // Stop the browser from reloading the page.
  event.preventDefault();

  const form = event.target;

  // Let the browser check the "required" fields and show its own messages.
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const data = new FormData(form);

  /* ----- Booking form ----- */
  if (form.id === "booking-form") {
    const status = document.getElementById("booking-status");

    const booking = {
      name: data.get("name").trim(),
      email: data.get("email").trim(),
      phone: data.get("phone").trim(),
      service: data.get("service"),
      date: data.get("date"),
      time: data.get("time"),
      design: data.get("design").trim(),
      message: data.get("message").trim(),
      savedAt: new Date().toISOString()
    };

    // Extra checks the HTML attributes cannot do on their own.
    if (booking.name === "") {
      showStatus(status, "error", "Please enter your full name.");
      return;
    }
    if (booking.date < getTodayString()) {
      showStatus(status, "error", "Please choose a date that is today or later.");
      return;
    }

    // Only show the confirmation if the data was really saved.
    const saved = saveToLocalStorage(BOOKINGS_KEY, booking);
    if (!saved) {
      showStatus(status, "error", "Sorry, your browser blocked saving. Please try another browser or turn off private mode.");
      return;
    }

    status.textContent = "";
    status.className = "form-status";
    form.reset();
    showBookingConfirmation(booking);
    return;
  }

  /* ----- Contact form ----- */
  if (form.id === "contact-form") {
    const status = document.getElementById("contact-status");

    const contact = {
      name: data.get("name").trim(),
      email: data.get("email").trim(),
      message: data.get("message").trim(),
      savedAt: new Date().toISOString()
    };

    if (contact.name === "" || contact.message === "") {
      showStatus(status, "error", "Please fill in your name and message.");
      return;
    }

    const saved = saveToLocalStorage(MESSAGES_KEY, contact);
    if (!saved) {
      showStatus(status, "error", "Sorry, your browser blocked saving. Please try another browser or turn off private mode.");
      return;
    }

    showStatus(
      status,
      "success",
      "Thank you, " + contact.name + "! Your message has been saved on this device. " +
      "(Demo note: this website has no server, so it has not been sent to the business.)"
    );
    form.reset();
  }
}

/* ---------- 6. START-UP CODE ---------- */

// Runs once the page's HTML has loaded.
document.addEventListener("DOMContentLoaded", function () {
  setupMobileMenu();
  setupHeaderScroll();

  // Footer copyright year updates itself.
  const year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Each page's <body> has data-page="home", "services", etc.
  const page = document.body.dataset.page;

  if (page === "home") {
    // Homepage shows only services marked featured: true.
    renderServices(services.filter(function (service) {
      return service.featured;
    }));
  }

  if (page === "services") {
    renderServices(services);
  }

  if (page === "booking") {
    populateServiceDropdown(services);
    setMinimumDate();
  }

  // Start the scroll animation after the service cards exist.
  setupReveal();

  // Connect saveMessages() to whichever form exists on this page.
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", saveMessages);
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", saveMessages);
  }
});
