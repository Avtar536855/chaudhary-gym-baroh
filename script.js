const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    primaryNav.classList.remove("is-open");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

const siteHeader = document.querySelector(".site-header");
window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 120);
}, { passive: true });

document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const name = new FormData(form).get("name").trim();
  const message = document.querySelector("#form-message");

  fetch("/", {
    method: "POST",
    body: new FormData(form),
  })
    .then((response) => {
      if (!response.ok) throw new Error("Submission failed");
      message.textContent =
        `Thanks, ${name}! We have received your request. You can also call or WhatsApp us at +91 86270 66535.`;
      form.reset();
    })
    .catch(() => {
      message.textContent =
        "Your request could not be sent. Please call or WhatsApp us at +91 86270 66535.";
    });
});

const bookingModal = document.querySelector("#booking-modal");
const bookingForm = document.querySelector("#booking-form");
const bookingDate = document.querySelector("#booking-date");
const paymentDetails = document.querySelector("#payment-details");
const cashPaymentNote = document.querySelector("#cash-payment-note");
const upiIdInput = document.querySelector("#upi-id");
const upiReferenceInput = document.querySelector("#upi-reference");
const paymentProofInput = document.querySelector("#payment-proof");
const qrImage = document.querySelector("#upi-qr");
const upiHelp = document.querySelector("#upi-help");

document.querySelectorAll(".schedule-day").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".schedule-day").forEach((day) => {
      day.classList.remove("active");
      day.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
  });
});

const today = new Date();
const todayValue = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
bookingDate.min = todayValue;

const openBooking = (button) => {
  const plan = button.dataset.plan;
  const price = button.dataset.price;
  const billing = button.dataset.billing;
  const formattedPrice = new Intl.NumberFormat("en-IN").format(Number(price));

  document.querySelector("#booking-plan").textContent = plan;
  document.querySelector("#booking-price").textContent = `₹${formattedPrice} / ${billing}`;
  document.querySelector("#pay-amount").textContent = `₹${formattedPrice}`;
  document.querySelector("#hidden-plan").value = plan;
  document.querySelector("#hidden-amount").value = price;
  document.querySelector("#booking-message").textContent = "";
  bookingDate.value = todayValue;

  if (typeof bookingModal.showModal === "function") {
    bookingModal.showModal();
  } else {
    bookingModal.setAttribute("open", "");
  }
};

document.querySelectorAll(".booking-trigger, .schedule-book").forEach((button) => {
  button.addEventListener("click", () => openBooking(button));
});

document.querySelector(".modal-close").addEventListener("click", () => bookingModal.close());

bookingModal.addEventListener("click", (event) => {
  if (event.target === bookingModal) bookingModal.close();
});

const updatePaymentFields = () => {
  const isUpi = document.querySelector('input[name="paymentMethod"]:checked').value === "UPI";
  paymentDetails.hidden = !isUpi;
  cashPaymentNote.hidden = isUpi;
  [upiIdInput, upiReferenceInput, paymentProofInput].forEach((input) => {
    input.disabled = !isUpi;
    input.required = isUpi;
  });
};

upiIdInput.addEventListener("input", () => {
  const upiId = upiIdInput.value.trim();
  if (!upiId.includes("@")) {
    qrImage.hidden = true;
    upiHelp.textContent = "Enter the gym UPI ID to create a scannable payment QR.";
    return;
  }

  const price = document.querySelector("#hidden-amount").value;
  const plan = document.querySelector("#booking-plan").textContent;
  const upiLink = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("Chaudhary Gym")}&am=${encodeURIComponent(price)}&tn=${encodeURIComponent(plan)}&cu=INR`;
  qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiLink)}`;
  qrImage.hidden = false;
  upiHelp.textContent = "Scan this QR with any UPI app.";
});

document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.checked) updatePaymentFields();
  });
});
updatePaymentFields();

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(bookingForm);
  const name = String(formData.get("bookingName")).trim();
  const plan = document.querySelector("#booking-plan").textContent;
  const date = document.querySelector("#booking-date").value;
  const paymentMethod = String(formData.get("paymentMethod"));
  const message = document.querySelector("#booking-message");

  if (paymentMethod === "UPI") {
    formData.set("paymentStatus", "Payment submitted — awaiting gym verification");
  } else {
    formData.set("paymentStatus", "Pay at gym");
  }

  fetch("/", {
    method: "POST",
    body: formData,
  })
    .then((response) => {
      if (!response.ok) throw new Error("Submission failed");
      message.textContent = `Booking received, ${name}! ${plan} is submitted for ${date}. We will verify the payment and contact you.`;
    })
    .catch(() => {
      message.textContent = "Booking could not be sent. Please check that Netlify form detection is enabled, then publish the site again.";
    });
});
