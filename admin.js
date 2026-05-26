// ============================================
// Admin Dashboard JavaScript
// Handles: auth checking, real-time data loading,
//          table rendering, search filtering, logout
// ============================================

import { auth, db } from "./firebase.js";
import { collection, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";

// ============================================
// Configuration
// ============================================
// Add the email addresses that are allowed to view the admin dashboard.
// Only these users will see the submissions after logging in.
// To add more admins, add more emails to this array.
//
// IMPORTANT: The email here must match an actual user created in
// Firebase Authentication (Email/Password sign-in method).
// Go to Firebase Console → Authentication → Users → "Add user"
// to create the admin account with the email below.
const ADMIN_EMAILS = ["admin@vtseva.org"];

// ============================================
// DOM Element References
// ============================================
const tableBody = document.getElementById("table-body");
const searchInput = document.getElementById("search-input");
const submissionCount = document.getElementById("submission-count");
const loadingIndicator = document.getElementById("loading-indicator");
const emptyState = document.getElementById("empty-state");
const authError = document.getElementById("auth-error");
const logoutBtn = document.getElementById("logout-btn");
const adminEmailDisplay = document.getElementById("admin-email-display");
const submissionsTable = document.getElementById("submissions-table");

// Store all submissions so we can filter them without re-fetching
let allSubmissions = [];

// Store the Firestore unsubscribe function so we can stop listening on logout
let unsubscribe = null;

// ============================================
// Auth State Listener
// Runs whenever the user's login state changes
// ============================================
onAuthStateChanged(auth, (user) => {
  if (!user) {
    // No user is signed in → redirect to login page
    window.location.href = "login.html";
    return;
  }

  // Check if the user's email is in the admin list
  if (!ADMIN_EMAILS.includes(user.email)) {
    // User is signed in but not an admin → show access denied
    showAccessDenied(user.email);
    return;
  }

  // User is an authenticated admin → show the dashboard
  adminEmailDisplay.textContent = user.email;
  startListeningForSubmissions();
});

// ============================================
// Real-time Firestore Listener
// Uses onSnapshot to get live updates whenever
// a new submission is added in Firestore.
// ============================================
function startListeningForSubmissions() {
  // Reference the "camp_signups" collection
  const signupsRef = collection(db, "camp_signups");

  // Listen for real-time changes
  unsubscribe = onSnapshot(
    signupsRef,
    (snapshot) => {
      // Convert snapshot to an array of submission objects
      allSubmissions = [];
      snapshot.forEach((doc) => {
        allSubmissions.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      // Sort by timestamp descending (newest first)
      // We sort in JavaScript to avoid needing a Firestore composite index
      allSubmissions.sort((a, b) => {
        return new Date(b.timestamp) - new Date(a.timestamp);
      });

      // Hide loading indicator
      loadingIndicator.style.display = "none";

      // Render the table with all submissions
      renderTable(allSubmissions);
    },
    (error) => {
      // Handle Firestore errors (e.g., permission denied, not configured)
      console.error("Firestore listener error:", error);
      loadingIndicator.textContent =
        "Error loading submissions. Check your Firebase configuration and Firestore security rules.";
    }
  );
}

// ============================================
// Render Table
// Takes an array of submissions and displays them
// ============================================
function renderTable(submissions) {
  // Update the submission count
  submissionCount.textContent = `${submissions.length} submission${submissions.length !== 1 ? "s" : ""}`;

  // Show/hide empty state
  if (submissions.length === 0) {
    submissionsTable.style.display = "none";
    emptyState.style.display = "block";
    return;
  }

  submissionsTable.style.display = "table";
  emptyState.style.display = "none";

  // Build table rows HTML
  let html = "";
  submissions.forEach((sub) => {
    html += `
      <tr>
        <td>${escapeHtml(sub.name || "")}</td>
        <td>${escapeHtml(sub.email || "")}</td>
        <td>${escapeHtml(sub.phone || "")}</td>
        <td>${escapeHtml(sub.grade || "")}</td>
        <td>${escapeHtml(sub.message || "")}</td>
        <td>${formatDate(sub.timestamp)}</td>
      </tr>
    `;
  });

  tableBody.innerHTML = html;
}

// ============================================
// Search / Filter
// Filters submissions by name, email, or phone
// ============================================
searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();

  // If search is empty, show all submissions
  if (!query) {
    renderTable(allSubmissions);
    return;
  }

  // Filter submissions where name, email, phone, or grade contains the search text
  const filtered = allSubmissions.filter((sub) => {
    const name = (sub.name || "").toLowerCase();
    const email = (sub.email || "").toLowerCase();
    const phone = (sub.phone || "").toLowerCase();
    const grade = (sub.grade || "").toLowerCase();
    return (
      name.includes(query) ||
      email.includes(query) ||
      phone.includes(query) ||
      grade.includes(query)
    );
  });

  renderTable(filtered);
});

// ============================================
// Logout
// ============================================
logoutBtn.addEventListener("click", async () => {
  // Stop listening to Firestore updates
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }

  try {
    await signOut(auth);
    // After signing out, onAuthStateChanged will fire and redirect to login
  } catch (error) {
    console.error("Logout error:", error);
  }
});

// ============================================
// Show Access Denied Message
// ============================================
function showAccessDenied(email) {
  // Hide table and loading, show error
  submissionsTable.style.display = "none";
  loadingIndicator.style.display = "none";
  emptyState.style.display = "none";
  authError.style.display = "block";
  authError.innerHTML = `
    <p>Access denied for <strong>${escapeHtml(email)}</strong>.</p>
    <p>This email is not listed as an admin. Contact the camp organizer to gain access.</p>
    <a href="login.html" class="btn btn-primary" style="margin-top:16px;">Go to Login</a>
  `;

  // Also hide the search bar and stats
  searchInput.style.display = "none";
  submissionCount.textContent = "";
}

// ============================================
// Utility: Format ISO timestamp to readable date
// ============================================
function formatDate(isoString) {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return isoString; // fallback: show the raw string
  }
}

// ============================================
// Utility: Prevent XSS by escaping HTML
// ============================================
function escapeHtml(text) {
  if (!text) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
