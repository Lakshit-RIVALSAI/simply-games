
// SIMPLY_GAMES website settings
const DEMO_VIDEO_URL = "";
const FORMSPREE_ENDPOINT = "";

document.getElementById("year").textContent = new Date().getFullYear();

// ===================================
// LIGHT / DARK MODE
// ===================================

const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
  const savedTheme = localStorage.getItem("simply-games-theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
  }

  function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-theme");

    themeToggle.textContent = isDark ? "☀️" : "🌙";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  updateThemeButton();

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");

    const isDark = document.body.classList.contains("dark-theme");

    localStorage.setItem(
      "simply-games-theme",
      isDark ? "dark" : "light"
    );

    updateThemeButton();
  });
}

// ===================================
// MOBILE NAVIGATION
// ===================================

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// ===================================
// DEMO VIDEO
// ===================================

const videoLink = document.getElementById("videoLink");
const videoHint = document.getElementById("videoHint");

if (videoLink && videoHint) {
  if (DEMO_VIDEO_URL.trim()) {
    videoLink.href = DEMO_VIDEO_URL;
    videoHint.textContent =
      "Opens the SIMPLY_GAMES demonstration video in a new tab.";
  } else {
    videoLink.addEventListener("click", event => {
      event.preventDefault();
      videoHint.textContent =
        "Demo link not added yet. Add it to DEMO_VIDEO_URL in script.js.";
    });
  }
}

// ===================================
// FEEDBACK FORM
// ===================================

const form = document.getElementById("reviewForm");
const message = document.getElementById("formMessage");

if (form && message) {
  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    if (!FORMSPREE_ENDPOINT.trim()) {
      message.textContent =
        "The review form is not connected yet. Follow SETUP.md to connect Formspree before publishing.";
      message.classList.add("error");
      return;
    }

    const submitButton = form.querySelector("button[type=submit]");

    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    message.textContent = "";

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      form.reset();
      message.textContent =
        "Thank you! Your feedback has been submitted.";
      message.classList.remove("error");

    } catch (error) {
      message.textContent =
        "Sorry, feedback could not be sent. Please try again later.";
      message.classList.add("error");

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send feedback ↗";
    }
  });
}

// ===================================
// SIMPLY_ASSIST SCREENSHOT ANALYSIS
// ===================================

const screenshotUpload = document.getElementById("screenshotUpload");
const screenshotPreview = document.getElementById("screenshotPreview");
const analyseScreenshot = document.getElementById("analyseScreenshot");
const screenshotStatus = document.getElementById("screenshotStatus");
const screenshotResults = document.getElementById("screenshotResults");

if (screenshotUpload && analyseScreenshot) {

  screenshotUpload.addEventListener("change", () => {
    const file = screenshotUpload.files[0];

    screenshotResults.textContent = "";
    screenshotPreview.style.display = "none";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      screenshotStatus.textContent = "Please choose an image.";
      return;
    }

    screenshotPreview.src = URL.createObjectURL(file);
    screenshotPreview.style.display = "block";
    screenshotStatus.textContent = "Image ready for analysis.";
  });

  analyseScreenshot.addEventListener("click", async () => {
    const file = screenshotUpload.files[0];

    if (!file) {
      screenshotStatus.textContent =
        "Please upload a screenshot first.";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    analyseScreenshot.disabled = true;
    analyseScreenshot.textContent = "Analysing...";
    screenshotStatus.textContent =
      "SIMPLY_ASSIST is analysing your screenshot...";
    screenshotResults.textContent = "";

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyse",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed.");
      }

      screenshotResults.textContent = data.analysis;
      screenshotStatus.textContent = "Analysis complete!";

    } catch (error) {
      screenshotStatus.textContent =
        "Couldn't connect to the AI backend. Make sure it is running.";
      console.error(error);

    } finally {
      analyseScreenshot.disabled = false;
      analyseScreenshot.textContent = "Analyse Screenshot";
    }
  });
}


// ===================================
// SIMPLY_GAMES PLAYER ACCOUNT ALPHA
// Local development server only.
// ===================================
const ACCOUNT_API = "http://localhost:3000/api/accounts";
let accountToken = localStorage.getItem("simply_games_token");
const accountNotice = document.getElementById("accountNotice");
function accountMessage(text, error=false) {
  if (!accountNotice) return;
  accountNotice.textContent = text;
  accountNotice.classList.toggle("error", error);
}
async function accountRequest(path, body, method="POST") {
  const response = await fetch(ACCOUNT_API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(accountToken ? { Authorization: "Bearer " + accountToken } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const data = await response.json().catch(() => ({ error: "The account server returned an unreadable response." }));
  if (!response.ok) throw new Error(data.error || "Account request failed.");
  return data;
}
function showSitePlayer(player) {
  document.getElementById("accountAuth").hidden = true;
  document.getElementById("sitePlayerProfile").hidden = false;
  document.getElementById("sitePlayerName").textContent = player.displayName || "PLAYER";
  document.getElementById("sitePlayerId").textContent = player.playerId || "";
  document.getElementById("siteLevel").textContent = player.level ?? 1;
  document.getElementById("siteXp").textContent = player.xp ?? 0;
  document.getElementById("siteMatches").textContent = player.stats?.matches ?? 0;
  document.getElementById("siteWins").textContent = player.stats?.wins ?? 0;
  document.getElementById("siteAccountType").textContent = (player.accountType || "guest").toUpperCase() + " PLAYER";
}
async function finishSiteAccount(data) {
  accountToken = data.token;
  localStorage.setItem("simply_games_token", accountToken);
  showSitePlayer(data.player);
}
document.querySelectorAll("[data-account-tab]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-account-tab]").forEach(tab => tab.classList.toggle("active", tab === button));
    document.querySelectorAll(".account-form").forEach(formEl => formEl.classList.toggle("active", formEl.id === "site" + button.dataset.accountTab.charAt(0).toUpperCase() + button.dataset.accountTab.slice(1) + "Form"));
    accountMessage("Guest play is instant. Registered accounts are local to this development server.");
  });
});
const guestForm = document.getElementById("siteGuestForm");
if (guestForm) guestForm.addEventListener("submit", async event => {
  event.preventDefault();
  try { await finishSiteAccount(await accountRequest("/guest", { displayName: document.getElementById("siteGuestName").value })); }
  catch (error) { accountMessage(error.message + " Check that the local account server is running.", true); }
});
const registerForm = document.getElementById("siteRegisterForm");
if (registerForm) registerForm.addEventListener("submit", async event => {
  event.preventDefault();
  try { await finishSiteAccount(await accountRequest("/register", { displayName: document.getElementById("siteRegName").value, username: document.getElementById("siteRegUser").value, password: document.getElementById("siteRegPass").value })); }
  catch (error) { accountMessage(error.message, true); }
});
const loginForm = document.getElementById("siteLoginForm");
if (loginForm) loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  try { await finishSiteAccount(await accountRequest("/login", { username: document.getElementById("siteLoginUser").value, password: document.getElementById("siteLoginPass").value })); }
  catch (error) { accountMessage(error.message, true); }
});
const signOut = document.getElementById("siteSignOut");
if (signOut) signOut.addEventListener("click", () => {
  accountToken = null; localStorage.removeItem("simply_games_token");
  document.getElementById("sitePlayerProfile").hidden = true;
  document.getElementById("accountAuth").hidden = false;
  accountMessage("You have signed out.");
});
if (accountToken) {
  accountRequest("/me", null, "GET").then(result => showSitePlayer(result.player)).catch(() => {
    localStorage.removeItem("simply_games_token"); accountToken = null;
  });
}
