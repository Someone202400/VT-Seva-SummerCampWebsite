// ============================================
// Main Website JavaScript
// Handles: form submission, navbar toggle,
//          smooth scrolling, and Firebase data saving
// ============================================

// Import Firestore from our local firebase.js config file
import { db } from "./firebase.js";
import { collection, addDoc } from "firebase/firestore";

// ============================================
// DOM Element References
// ============================================
const form = document.getElementById("signup-form");
const submitBtn = document.getElementById("submit-btn");
const formMessage = document.getElementById("form-message");
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");

// ============================================
// NAVBAR - Hamburger menu toggle
// Click the hamburger icon to show/hide nav links on mobile
// ============================================
hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// Close the mobile menu when a nav link is clicked
document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
  });
});

// Close the mobile menu when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".navbar")) {
    navLinks.classList.remove("active");
  }
});

// ============================================
// FORM SUBMISSION - Save signup data to Firestore
// ============================================
form.addEventListener("submit", async (e) => {
  // Stop the browser from reloading the page
  e.preventDefault();

  // ---------- Grab form values and trim whitespace ----------
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const grade = document.getElementById("grade").value;
  const message = document.getElementById("message").value.trim();

  // ---------- Validate required fields ----------
  if (!name) {
    showMessage("Please enter your full name.", "error");
    return;
  }

  if (!email) {
    showMessage("Please enter your email address.", "error");
    return;
  }

  // Basic email check: must contain "@" and a "."
  if (!email.includes("@") || !email.includes(".")) {
    showMessage("Please enter a valid email address.", "error");
    return;
  }

  if (!phone) {
    showMessage("Please enter your phone number.", "error");
    return;
  }

  // Phone: remove non-digit characters and check length
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length < 10) {
    showMessage("Please enter a valid phone number (at least 10 digits).", "error");
    return;
  }

  if (!grade) {
    showMessage("Please select your grade.", "error");
    return;
  }

  // ---------- Show loading state on button ----------
  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    // ---------- Save data to Firestore ----------
    // Data goes into the "camp_signups" collection as a new document.
    // Each document automatically gets a unique ID from Firestore.
    await addDoc(collection(db, "camp_signups"), {
      name: name,
      email: email,
      phone: phone,
      grade: grade,
      message: message || "",
      // Store timestamp as an ISO string (UTC).
      // This is beginner-friendly and easy to read.
      timestamp: new Date().toISOString(),
    });

    // ---------- Show success message ----------
    showMessage(
      "Thank you! Your interest has been registered. We'll be in touch!",
      "success"
    );

    // Clear all form fields
    form.reset();
  } catch (error) {
    // ---------- Handle errors (network, Firebase, etc.) ----------
    console.error("Firestore save error:", error);

    // Show a user-friendly message
    showMessage(
      "Something went wrong while saving your information. Please check your Firebase configuration and try again.",
      "error"
    );
  } finally {
    // ---------- Reset button state ----------
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});

// ============================================
// Helper: Display a message below the form
// ============================================
function showMessage(text, type) {
  formMessage.textContent = text;
  // Remove any previous classes and add the new one
  formMessage.className = "form-message " + type;

  // Scroll the message into view so the user sees it
  formMessage.scrollIntoView({ behavior: "smooth", block: "center" });

  // Auto-hide success messages after 6 seconds
  if (type === "success") {
    setTimeout(() => {
      formMessage.textContent = "";
      formMessage.className = "form-message";
    }, 6000);
  }
}
