import {
  CATEGORIES,
  DURATIONS,
  LEVELS,
  STARTING_CREDITS,
  getState,
} from "./store.js";
import {
  getActiveBookings,
  getBalance,
  getCancelRefundPreview,
  getLedgerTotal,
  getMemberById,
  getMemberLedgerWithRunningBalance,
  getMentorLeaderboard,
  getOfferAverageRating,
  getOfferOpenSlots,
  getRecommendedOffers,
  verifyIntegrity,
} from "./rules.js";

const THEME_STORAGE_KEY = "skillswap_theme";

function initThemePreference() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    saved = null;
  }
  if (saved !== "dark" && saved !== "light") {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    saved = prefersDark ? "dark" : "light";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, saved);
    } catch {
      // Ignore storage errors
    }
  }
  document.documentElement.setAttribute("data-theme", saved);
}

initThemePreference();

const themeBtnEl = document.getElementById("theme-toggle-btn");
if (themeBtnEl) {
  themeBtnEl.addEventListener("click", () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    const next = current === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  });
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatDateTime(ts) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(ts));
}

export function formatRating(offer) {
  const avg = getOfferAverageRating(offer);
  if (avg === null) return "No ratings yet";
  return `${avg.toFixed(1)} (${offer.ratingCount})`;
}

export function formatSignedAmount(amount) {
  if (amount > 0) return `+${amount}`;
  if (amount < 0) return `−${Math.abs(amount)}`;
  return "0";
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getCategorySlug(category) {
  return String(category || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function starSvg(filled = true, size = 14) {
  return `
    <svg class="star-svg ${filled ? "is-filled" : ""}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${
    filled ? "currentColor" : "none"
  }" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  `;
}

function checkCircleSvg(size = 16) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  `;
}

function alertCircleSvg(size = 14) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4M12 16h.01" />
    </svg>
  `;
}

function closeSvg(size = 16) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  `;
}

function searchSvg(size = 16) {
  return `
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  `;
}

function renderEmptyIcon(kind) {
  if (kind === "wallet") {
    return `
      <svg class="empty-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M16 12h6" />
        <circle cx="16" cy="12" r="1" fill="currentColor" />
      </svg>
    `;
  }
  if (kind === "sessions") {
    return `
      <svg class="empty-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    `;
  }
  if (kind === "mentor") {
    return `
      <svg class="empty-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    `;
  }
  return `
    <svg class="empty-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  `;
}

function getStatusBadgeClass(status) {
  if (status === "Booked") return "badge-indigo";
  if (status === "Completed") return "badge-success";
  return "badge-muted";
}

function getFilteredOffers(state, filters, now) {
  const query = filters.search.trim().toLowerCase();

  const list = state.offers.filter((offer) => {
    const mentor = getMemberById(state, offer.mentorId);
    const mentorName = mentor ? mentor.name.toLowerCase() : "";
    const matchesQuery =
      !query ||
      offer.title.toLowerCase().includes(query) ||
      mentorName.includes(query);
    const matchesCategory =
      filters.category === "All" || offer.category === filters.category;
    const matchesLevel =
      filters.level === "All" || offer.level === filters.level;
    return matchesQuery && matchesCategory && matchesLevel;
  });

  list.sort((a, b) => {
    if (filters.sort === "cost-asc") {
      return a.cost - b.cost || a.title.localeCompare(b.title);
    }
    if (filters.sort === "cost-desc") {
      return b.cost - a.cost || a.title.localeCompare(b.title);
    }
    if (filters.sort === "rating-desc") {
      const avgA = getOfferAverageRating(a);
      const avgB = getOfferAverageRating(b);
      if (avgA === null && avgB === null) return a.cost - b.cost;
      if (avgA === null) return 1;
      if (avgB === null) return -1;
      return avgB - avgA || b.ratingCount - a.ratingCount;
    }
    return getOfferOpenSlots(b, now).length - getOfferOpenSlots(a, now).length;
  });

  return list;
}

export function showToast(message, type = "info") {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.setAttribute("role", "status");
  el.textContent = message;
  root.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, 4000);
}

export function renderHeader(uiState) {
  const state = getState();
  const memberSelect = document.getElementById("member-select");
  const avatarEl = document.getElementById("header-avatar");
  const balanceEl = document.getElementById("header-balance");
  const themeBtn = document.getElementById("theme-toggle-btn");

  let activeTheme = "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      activeTheme = saved;
    }
  } catch {
    activeTheme = state.theme === "dark" ? "dark" : "light";
  }

  state.theme = activeTheme;
  document.documentElement.setAttribute("data-theme", activeTheme);

  if (themeBtn) {
    themeBtn.setAttribute(
      "aria-label",
      activeTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
    themeBtn.setAttribute("aria-pressed", activeTheme === "dark" ? "true" : "false");
  }

  if (memberSelect) {
    memberSelect.innerHTML = state.members
      .map(
        (m) =>
          `<option value="${escapeHtml(m.id)}" ${
            m.id === state.selectedMemberId ? "selected" : ""
          }>${escapeHtml(m.name)}</option>`
      )
      .join("");
  }

  const currentMember = getMemberById(state, state.selectedMemberId);
  if (avatarEl) {
    avatarEl.textContent = getInitials(currentMember ? currentMember.name : "");
  }

  const balance = getBalance(state, state.selectedMemberId);
  if (balanceEl) {
    balanceEl.textContent = `${balance} credit${balance === 1 ? "" : "s"}`;
  }

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    const isSelected = tab.dataset.tab === uiState.activeTab;
    tab.setAttribute("aria-selected", isSelected ? "true" : "false");
  });
}

export function renderMarketplaceResults(uiState) {
  const container = document.getElementById("marketplace-results");
  if (!container) return;

  const state = getState();
  const now = Date.now();
  const filtered = getFilteredOffers(state, uiState.filters, now);
  const hasActiveFilters =
    uiState.filters.search.trim() !== "" ||
    uiState.filters.category !== "All" ||
    uiState.filters.level !== "All";

  const metaHtml = `
    <div class="filter-meta">
      <span class="tabular-nums"><strong>${filtered.length}</strong> ${
    filtered.length === 1 ? "skill" : "skills"
  } found</span>
      ${
        hasActiveFilters
          ? `<button type="button" class="btn-text" data-action="clear-filters">Clear filters</button>`
          : ""
      }
    </div>
  `;

  if (filtered.length === 0) {
    container.innerHTML = `
      ${metaHtml}
      <div class="empty-state">
        <div class="empty-icon-wrap">${renderEmptyIcon("search")}</div>
        <h3>No skills match your filters</h3>
        <p>Try a different search query or reset your category and level filters.</p>
        <button type="button" class="btn btn-secondary" data-action="clear-filters">Clear filters</button>
      </div>
    `;
    return;
  }

  const cardsHtml = filtered
    .map((offer) => {
      const mentor = getMemberById(state, offer.mentorId);
      const mentorName = mentor ? mentor.name : "Unknown";
      const isOwn = offer.mentorId === state.selectedMemberId;
      const openSlots = getOfferOpenSlots(offer, now);
      const isFullyBooked = openSlots.length === 0;
      const catSlug = getCategorySlug(offer.category);
      const avgRating = getOfferAverageRating(offer);
      const inlineError =
        uiState.ownOfferWarningId === offer.id
          ? "You cannot book your own offer."
          : "";

      return `
        <article class="card offer-card" data-offer-id="${escapeHtml(offer.id)}">
          <div class="offer-card-top">
            <div class="offer-badges-row">
              <span class="cat-pill cat-pill--${escapeHtml(catSlug)}">${escapeHtml(
        offer.category
      )}</span>
              ${isOwn ? `<span class="badge-outline-indigo">Your offer</span>` : ""}
              ${isFullyBooked ? `<span class="badge badge-muted">Fully Booked</span>` : ""}
            </div>

            <h3 class="offer-title">${escapeHtml(offer.title)}</h3>

            <div class="offer-mentor-row">
              <span class="avatar-circle avatar-xs" aria-hidden="true">${escapeHtml(
                getInitials(mentorName)
              )}</span>
              <span class="offer-mentor-name">${escapeHtml(mentorName)}</span>
            </div>

            <div class="offer-chips-row">
              <span class="meta-chip">${escapeHtml(offer.level)}</span>
              <span class="meta-chip tabular-nums">${offer.duration} min</span>
            </div>

            <div class="offer-stats-row">
              <span class="rating-inline tabular-nums">
                ${starSvg(avgRating !== null, 14)}
                <span>${
                  avgRating === null
                    ? "No ratings yet"
                    : `${avgRating.toFixed(1)} (${offer.ratingCount})`
                }</span>
              </span>
              <span class="slots-count tabular-nums ${
                isFullyBooked ? "text-muted" : ""
              }">${openSlots.length} open ${
        openSlots.length === 1 ? "slot" : "slots"
      }</span>
            </div>
          </div>

          <div class="offer-card-footer">
            <div class="offer-action-row">
              <span class="offer-cost tabular-nums">${offer.cost} credit${
        offer.cost === 1 ? "" : "s"
      }</span>
              <button
                type="button"
                class="btn ${isOwn ? "btn-secondary" : "btn-primary"} btn-sm"
                data-action="open-book"
                data-offer-id="${escapeHtml(offer.id)}"
                ${
                  isFullyBooked
                    ? 'disabled title="No open future slots available"'
                    : ""
                }
              >
                ${isFullyBooked ? "Fully Booked" : "Book"}
              </button>
            </div>
            ${
              inlineError
                ? `<div class="field-error" role="alert">${alertCircleSvg(
                    13
                  )}<span>${escapeHtml(inlineError)}</span></div>`
                : ""
            }
          </div>
        </article>
      `;
    })
    .join("");

  container.innerHTML = `${metaHtml}<div class="offers-grid">${cardsHtml}</div>`;
}

function renderMarketplace(uiState) {
  const state = getState();
  const now = Date.now();
  const recommended = getRecommendedOffers(state, state.selectedMemberId, now);

  const recommendedHtml =
    recommended.length > 0
      ? `
        <section class="recommended-bar" aria-label="Recommended for you">
          <div class="recommended-label">Recommended based on your bookings</div>
          <div class="recommended-chips">
            ${recommended
              .map((offer) => {
                const mentor = getMemberById(state, offer.mentorId);
                return `
                  <div class="recommended-chip">
                    <span><strong>${escapeHtml(offer.title)}</strong> · ${escapeHtml(
                  mentor ? mentor.name : ""
                )} · <span class="tabular-nums">${offer.cost} cr</span></span>
                    <button
                      type="button"
                      class="btn btn-secondary btn-xs"
                      data-action="open-book"
                      data-offer-id="${escapeHtml(offer.id)}"
                    >Book</button>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>
      `
      : "";

  return `
    <section aria-labelledby="marketplace-heading">
      <div class="page-header">
        <div>
          <h2 id="marketplace-heading" class="page-title">Skill Marketplace</h2>
          <p class="page-subtitle">Browse peer-led sessions and book time slots with your credits.</p>
        </div>
      </div>

      ${recommendedHtml}

      <div class="toolbar-card card">
        <div class="filters-bar">
          <div class="field">
            <label for="search-input">Search</label>
            <div class="search-input-wrap">
              <span class="search-icon">${searchSvg(15)}</span>
              <input
                id="search-input"
                type="search"
                placeholder="Search title or mentor..."
                value="${escapeHtml(uiState.filters.search)}"
              />
            </div>
          </div>

          <div class="field">
            <label for="category-filter">Category</label>
            <select id="category-filter">
              <option value="All" ${
                uiState.filters.category === "All" ? "selected" : ""
              }>All categories</option>
              ${CATEGORIES.map(
                (cat) =>
                  `<option value="${escapeHtml(cat)}" ${
                    uiState.filters.category === cat ? "selected" : ""
                  }>${escapeHtml(cat)}</option>`
              ).join("")}
            </select>
          </div>

          <div class="field">
            <label for="level-filter">Level</label>
            <select id="level-filter">
              <option value="All" ${
                uiState.filters.level === "All" ? "selected" : ""
              }>All levels</option>
              ${LEVELS.map(
                (lvl) =>
                  `<option value="${escapeHtml(lvl)}" ${
                    uiState.filters.level === lvl ? "selected" : ""
                  }>${escapeHtml(lvl)}</option>`
              ).join("")}
            </select>
          </div>

          <div class="field">
            <label for="sort-select">Sort</label>
            <select id="sort-select">
              <option value="cost-asc" ${
                uiState.filters.sort === "cost-asc" ? "selected" : ""
              }>Credit cost: Low to High</option>
              <option value="cost-desc" ${
                uiState.filters.sort === "cost-desc" ? "selected" : ""
              }>Credit cost: High to Low</option>
              <option value="rating-desc" ${
                uiState.filters.sort === "rating-desc" ? "selected" : ""
              }>Rating: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div id="marketplace-results"></div>
    </section>
  `;
}

function renderWallet() {
  const state = getState();
  const member = getMemberById(state, state.selectedMemberId);
  const balance = getBalance(state, state.selectedMemberId);
  const ledgerTotal = getLedgerTotal(state, state.selectedMemberId);
  const entries = getMemberLedgerWithRunningBalance(state, state.selectedMemberId);
  const integrity = verifyIntegrity(state);

  const ledgerRows = entries
    .map((entry) => {
      const amountClass = entry.amount >= 0 ? "amount-pos" : "amount-neg";
      const typeClass =
        entry.type === "earning"
          ? "badge-success"
          : entry.type === "refund"
          ? "badge-indigo"
          : "badge-muted";
      return `
        <tr>
          <td data-label="Date" class="tabular-nums text-muted">${escapeHtml(
            formatDateTime(entry.timestamp)
          )}</td>
          <td data-label="Type"><span class="badge ${typeClass}">${escapeHtml(
        capitalize(entry.type)
      )}</span></td>
          <td data-label="Session">${escapeHtml(entry.description)} <code class="mono-inline">${escapeHtml(
        entry.bookingId
      )}</code></td>
          <td data-label="Amount" class="num-col tabular-nums ${amountClass}">${escapeHtml(
        formatSignedAmount(entry.amount)
      )}</td>
          <td data-label="Balance" class="num-col tabular-nums"><strong>${
            entry.runningBalance
          }</strong></td>
        </tr>
      `;
    })
    .join("");

  return `
    <section aria-labelledby="wallet-heading">
      <div class="page-header">
        <div>
          <h2 id="wallet-heading" class="page-title">Credit Wallet</h2>
          <p class="page-subtitle">Computed ledger balance and full transaction history for ${escapeHtml(
            member ? member.name : ""
          )}.</p>
        </div>
      </div>

      <div class="card wallet-summary">
        <div>
          <span class="caption-label">Current Balance</span>
          <div class="wallet-balance-big tabular-nums">${balance} credit${
    balance === 1 ? "" : "s"
  }</div>
          <p class="reconciliation-line tabular-nums">
            Starting ${STARTING_CREDITS} + ledger total ${formatSignedAmount(
    ledgerTotal
  )} = Balance ${balance}
          </p>
        </div>

        <div class="wallet-actions">
          <span class="verified-pill ${
            integrity.ok ? "is-ok" : "is-error"
          }" title="Real-time ledger reconciliation status">
            ${integrity.ok ? checkCircleSvg(15) : alertCircleSvg(15)}
            <span>${integrity.ok ? "Ledger verified" : "Ledger error"}</span>
          </span>
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            data-action="export-csv"
            ${
              entries.length === 0
                ? 'disabled title="No transactions to export yet"'
                : ""
            }
          >
            Export CSV
          </button>
        </div>
      </div>

      ${
        entries.length === 0
          ? `
            <div class="empty-state">
              <div class="empty-icon-wrap">${renderEmptyIcon("wallet")}</div>
              <h3>No transactions yet</h3>
              <p>You start with ${STARTING_CREDITS} credits. Book or complete a session to see ledger activity.</p>
            </div>
          `
          : `
            <div class="table-card">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date / Time</th>
                    <th>Type</th>
                    <th>Session</th>
                    <th class="num-col">Amount</th>
                    <th class="num-col">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  ${ledgerRows}
                </tbody>
              </table>
            </div>
          `
      }
    </section>
  `;
}

function renderMySessions(uiState) {
  const state = getState();
  const memberId = state.selectedMemberId;
  const bookings = state.bookings
    .filter((b) => b.learnerId === memberId)
    .slice()
    .sort((a, b) => {
      if (a.status === "Booked" && b.status !== "Booked") return -1;
      if (b.status === "Booked" && a.status !== "Booked") return 1;
      if (a.status === "Booked" && b.status === "Booked") return a.start - b.start;
      return b.start - a.start;
    });

  const activeCount = getActiveBookings(state, memberId).length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;

  const listHtml =
    bookings.length === 0
      ? `
        <div class="empty-state">
          <div class="empty-icon-wrap">${renderEmptyIcon("sessions")}</div>
          <h3>No sessions booked</h3>
          <p>Browse the Marketplace to reserve your first peer learning session.</p>
          <button type="button" class="btn btn-primary" data-action="go-marketplace">Browse Marketplace</button>
        </div>
      `
      : `
        <div class="sessions-list">
          ${bookings
            .map((booking) => {
              const mentor = getMemberById(state, booking.mentorId);
              const selectedStars = uiState.selectedRatings[booking.id] || 0;
              let actionHtml = "";

              if (booking.status === "Booked") {
                actionHtml = `
                  <button
                    type="button"
                    class="btn btn-destructive btn-sm"
                    data-action="prompt-cancel"
                    data-booking-id="${escapeHtml(booking.id)}"
                  >
                    Cancel
                  </button>
                `;
              } else if (booking.status === "Completed") {
                if (booking.rating !== null) {
                  const starsRow = [1, 2, 3, 4, 5]
                    .map((i) => starSvg(i <= booking.rating, 14))
                    .join("");
                  actionHtml = `
                    <span class="rated-display tabular-nums">
                      <span class="rated-stars">${starsRow}</span>
                      <span>Rated ${booking.rating}/5</span>
                    </span>
                  `;
                } else {
                  actionHtml = `
                    <div class="rating-box" aria-label="Rate this completed session">
                      <div class="star-group" role="group" aria-label="Choose 1 to 5 stars">
                        ${[1, 2, 3, 4, 5]
                          .map(
                            (star) => `
                              <button
                                type="button"
                                class="star-btn ${
                                  selectedStars >= star ? "active" : ""
                                }"
                                data-action="select-star"
                                data-booking-id="${escapeHtml(booking.id)}"
                                data-star="${star}"
                                aria-label="${star} star${star === 1 ? "" : "s"}"
                              >${starSvg(selectedStars >= star, 15)}</button>
                            `
                          )
                          .join("")}
                      </div>
                      <button
                        type="button"
                        class="btn btn-primary btn-sm"
                        data-action="submit-rating"
                        data-booking-id="${escapeHtml(booking.id)}"
                      >
                        Submit Rating
                      </button>
                    </div>
                  `;
                }
              }

              return `
                <article class="card session-card ${
                  booking.status === "Cancelled" ? "is-muted" : ""
                }">
                  <div class="session-main">
                    <div class="offer-badges-row">
                      <span class="badge ${getStatusBadgeClass(
                        booking.status
                      )}">${escapeHtml(booking.status)}</span>
                      <code class="mono-inline">${escapeHtml(booking.id)}</code>
                    </div>
                    <h3 class="offer-title">${escapeHtml(booking.skillTitle)}</h3>
                    <div class="session-meta tabular-nums">
                      <span>Mentor: <strong>${escapeHtml(
                        mentor ? mentor.name : "Unknown"
                      )}</strong></span>
                      <span>${escapeHtml(formatDateTime(booking.start))} (${
                booking.duration
              } min)</span>
                      <span>${booking.cost} credit${
                booking.cost === 1 ? "" : "s"
              }</span>
                    </div>
                  </div>
                  <div class="session-actions">
                    ${actionHtml}
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `;

  return `
    <section aria-labelledby="sessions-heading">
      <div class="page-header">
        <div>
          <h2 id="sessions-heading" class="page-title">My Sessions</h2>
          <p class="page-subtitle">Manage upcoming bookings, cancellation refunds, and ratings.</p>
        </div>
      </div>

      <div class="sessions-summary tabular-nums">
        <span class="badge badge-indigo">Active: ${activeCount} / 3</span>
        <span class="badge badge-success">Completed: ${completedCount}</span>
        <span class="badge badge-muted">Cancelled: ${cancelledCount}</span>
      </div>

      ${listHtml}
    </section>
  `;
}

function renderMentorDesk(uiState) {
  const state = getState();
  const now = Date.now();
  const mentorId = state.selectedMemberId;
  const form = uiState.mentorForm;

  const myOffers = state.offers.filter((o) => o.mentorId === mentorId);
  const myBookings = state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort((a, b) => a.start - b.start);

  const leaderboard = getMentorLeaderboard(state);

  const myOffersHtml =
    myOffers.length === 0
      ? `
        <div class="empty-state">
          <div class="empty-icon-wrap">${renderEmptyIcon("mentor")}</div>
          <h3>No offers published yet</h3>
          <p>Use the form to publish a skill offer and open time slots for peers.</p>
        </div>
      `
      : myOffers
          .map((offer) => {
            const slotsSorted = offer.slots.slice().sort((a, b) => a.start - b.start);
            const catSlug = getCategorySlug(offer.category);
            return `
              <article class="card">
                <div class="offer-badges-row" style="margin-bottom: 8px;">
                  <span class="cat-pill cat-pill--${escapeHtml(catSlug)}">${escapeHtml(
              offer.category
            )}</span>
                  <span class="meta-chip">${escapeHtml(offer.level)}</span>
                  <span class="meta-chip tabular-nums">${offer.duration} min</span>
                  <span class="meta-chip tabular-nums">${offer.cost} credit${
              offer.cost === 1 ? "" : "s"
            }</span>
                </div>
                <h4 class="offer-title">${escapeHtml(offer.title)}</h4>
                <p class="caption-text tabular-nums" style="margin: 4px 0 10px;">
                  Rating: ${escapeHtml(formatRating(offer))}
                </p>
                <ul class="mentor-offer-slots">
                  ${slotsSorted
                    .map((slot) => {
                      let statusBadge = `<span class="badge badge-success">Open</span>`;
                      if (slot.bookingId !== null) {
                        const booking = state.bookings.find(
                          (b) => b.id === slot.bookingId
                        );
                        const learner = booking
                          ? getMemberById(state, booking.learnerId)
                          : null;
                        const label = booking
                          ? `${booking.status}${
                              learner ? ` · ${learner.name}` : ""
                            }`
                          : "Booked";
                        const badgeCls = booking
                          ? getStatusBadgeClass(booking.status)
                          : "badge-indigo";
                        statusBadge = `<span class="badge ${badgeCls}">${escapeHtml(
                          label
                        )}</span>`;
                      } else if (slot.start <= now) {
                        statusBadge = `<span class="badge badge-muted">Past</span>`;
                      }
                      return `
                        <li class="mentor-offer-slot-item">
                          <span class="tabular-nums">${escapeHtml(
                            formatDateTime(slot.start)
                          )}</span>
                          ${statusBadge}
                        </li>
                      `;
                    })
                    .join("")}
                </ul>
              </article>
            `;
          })
          .join("");

  const bookingsTableHtml =
    myBookings.length === 0
      ? `
        <div class="empty-state">
          <div class="empty-icon-wrap">${renderEmptyIcon("sessions")}</div>
          <h3>No learner bookings yet</h3>
          <p>Bookings on your offers will appear here ordered by start time.</p>
        </div>
      `
      : `
        <div class="table-card">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Learner</th>
                <th>Skill</th>
                <th>Start Time</th>
                <th>Status</th>
                <th class="num-col">Action</th>
              </tr>
            </thead>
            <tbody>
              ${myBookings
                .map((booking) => {
                  const learner = getMemberById(state, booking.learnerId);
                  const canCompleteNow = now >= booking.start;
                  return `
                    <tr>
                      <td data-label="Booking ID"><code class="mono-inline">${escapeHtml(
                        booking.id
                      )}</code></td>
                      <td data-label="Learner"><strong>${escapeHtml(
                        learner ? learner.name : "Unknown"
                      )}</strong></td>
                      <td data-label="Skill">${escapeHtml(booking.skillTitle)}</td>
                      <td data-label="Start Time" class="tabular-nums text-muted">${escapeHtml(
                        formatDateTime(booking.start)
                      )}</td>
                      <td data-label="Status">
                        <span class="badge ${getStatusBadgeClass(
                          booking.status
                        )}">${escapeHtml(booking.status)}</span>
                      </td>
                      <td data-label="Action" class="num-col">
                        ${
                          booking.status === "Booked"
                            ? `<div class="action-hint-stack">
                                <button
                                  type="button"
                                  class="btn ${
                                    canCompleteNow ? "btn-primary" : "btn-secondary"
                                  } btn-xs"
                                  data-action="complete-booking"
                                  data-booking-id="${escapeHtml(booking.id)}"
                                  title="${
                                    canCompleteNow
                                      ? "Mark session completed to earn credits"
                                      : "Available after session starts"
                                  }"
                                >Mark Completed</button>
                                ${
                                  !canCompleteNow
                                    ? `<span class="helper-hint">Available after session starts</span>`
                                    : ""
                                }
                              </div>`
                            : `<span class="text-muted">—</span>`
                        }
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;

  return `
    <section aria-labelledby="mentor-heading">
      <div class="page-header">
        <div>
          <h2 id="mentor-heading" class="page-title">Mentor Desk</h2>
          <p class="page-subtitle">Publish skill offers, track upcoming sessions, and earn credits upon completion.</p>
        </div>
      </div>

      <div class="mentor-grid">
        <div class="card">
          <h3 class="section-heading">Create Skill Offer</h3>
          <form id="create-offer-form" class="mentor-form" novalidate>
            ${
              form.formError
                ? `<div class="inline-alert inline-alert-error" role="alert">${alertCircleSvg(
                    16
                  )}<span>${escapeHtml(form.formError)}</span></div>`
                : ""
            }

            <div class="field">
              <label for="offer-title">Skill Title</label>
              <input
                id="offer-title"
                name="title"
                type="text"
                placeholder="e.g. Intro to SQL Joins"
                value="${escapeHtml(form.title)}"
              />
              <span class="field-helper">Minimum 3 characters describing what you will teach.</span>
              ${
                form.errors.title
                  ? `<span class="field-error">${alertCircleSvg(
                      13
                    )}<span>${escapeHtml(form.errors.title)}</span></span>`
                  : ""
              }
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="offer-category">Category</label>
                <select id="offer-category" name="category">
                  <option value="">Select category</option>
                  ${CATEGORIES.map(
                    (cat) =>
                      `<option value="${escapeHtml(cat)}" ${
                        form.category === cat ? "selected" : ""
                      }>${escapeHtml(cat)}</option>`
                  ).join("")}
                </select>
                ${
                  form.errors.category
                    ? `<span class="field-error">${alertCircleSvg(
                        13
                      )}<span>${escapeHtml(form.errors.category)}</span></span>`
                    : ""
                }
              </div>

              <div class="field">
                <label for="offer-level">Level</label>
                <select id="offer-level" name="level">
                  <option value="">Select level</option>
                  ${LEVELS.map(
                    (lvl) =>
                      `<option value="${escapeHtml(lvl)}" ${
                        form.level === lvl ? "selected" : ""
                      }>${escapeHtml(lvl)}</option>`
                  ).join("")}
                </select>
                ${
                  form.errors.level
                    ? `<span class="field-error">${alertCircleSvg(
                        13
                      )}<span>${escapeHtml(form.errors.level)}</span></span>`
                    : ""
                }
              </div>
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="offer-duration">Duration</label>
                <select id="offer-duration" name="duration">
                  ${DURATIONS.map(
                    (dur) =>
                      `<option value="${dur}" ${
                        Number(form.duration) === dur ? "selected" : ""
                      }>${dur} minutes</option>`
                  ).join("")}
                </select>
                ${
                  form.errors.duration
                    ? `<span class="field-error">${alertCircleSvg(
                        13
                      )}<span>${escapeHtml(form.errors.duration)}</span></span>`
                    : ""
                }
              </div>

              <div class="field">
                <label for="offer-cost">Credit Cost</label>
                <input
                  id="offer-cost"
                  name="cost"
                  type="number"
                  min="1"
                  max="5"
                  step="1"
                  value="${escapeHtml(form.cost)}"
                />
                <span class="field-helper">Whole number from 1 to 5 credits.</span>
                ${
                  form.errors.cost
                    ? `<span class="field-error">${alertCircleSvg(
                        13
                      )}<span>${escapeHtml(form.errors.cost)}</span></span>`
                    : ""
                }
              </div>
            </div>

            <div class="field">
              <label for="slot-input-0">Time Slots</label>
              <div class="slots-builder">
                ${form.slots
                  .map(
                    (slotVal, idx) => `
                      <div class="slot-input-row">
                        <input
                          id="slot-input-${idx}"
                          type="datetime-local"
                          data-slot-index="${idx}"
                          aria-label="Time slot ${idx + 1}"
                          value="${escapeHtml(slotVal)}"
                        />
                        <button
                          type="button"
                          class="btn btn-secondary btn-sm"
                          data-action="remove-slot-row"
                          data-slot-index="${idx}"
                          aria-label="Remove slot ${idx + 1}"
                        >Remove</button>
                      </div>
                    `
                  )
                  .join("")}
                <div>
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-action="add-slot-row"
                  >+ Add Slot</button>
                </div>
              </div>
              <span class="field-helper">All slots must be unique and in the future.</span>
              ${
                form.errors.slots
                  ? `<span class="field-error">${alertCircleSvg(
                      13
                    )}<span>${escapeHtml(form.errors.slots)}</span></span>`
                  : ""
              }
            </div>

            <button type="submit" class="btn btn-primary">Publish Offer</button>
          </form>
        </div>

        <div class="mentor-right-col">
          <div>
            <h3 class="section-heading">Bookings on My Offers</h3>
            ${bookingsTableHtml}
          </div>

          <div>
            <h3 class="section-heading">My Offers (${myOffers.length})</h3>
            <div class="mentor-offers-stack">
              ${myOffersHtml}
            </div>
          </div>

          <div>
            <h3 class="section-heading">Mentor Leaderboard</h3>
            <div class="table-card">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Mentor</th>
                    <th class="num-col">Completed</th>
                    <th class="num-col">Credits Earned</th>
                  </tr>
                </thead>
                <tbody>
                  ${leaderboard
                    .map(
                      (row, idx) => `
                        <tr>
                          <td data-label="Rank" class="tabular-nums text-muted">#${
                            idx + 1
                          }</td>
                          <td data-label="Mentor"><strong>${escapeHtml(
                            row.member.name
                          )}</strong></td>
                          <td data-label="Completed" class="num-col tabular-nums">${
                            row.completedCount
                          }</td>
                          <td data-label="Credits Earned" class="num-col tabular-nums"><strong>${
                            row.creditsEarned
                          }</strong></td>
                        </tr>
                      `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

let activeModalTrapCleanup = null;
let lastFocusedBeforeModal = null;

function setupModalFocusTrap(root) {
  if (activeModalTrapCleanup) {
    activeModalTrapCleanup();
    activeModalTrapCleanup = null;
  }

  const dialog = root.querySelector(".modal-dialog");
  if (!dialog) return;

  if (!lastFocusedBeforeModal && document.activeElement instanceof HTMLElement) {
    lastFocusedBeforeModal = document.activeElement;
  }

  const getFocusable = () =>
    Array.from(
      dialog.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

  const focusable = getFocusable();
  if (focusable.length > 0) {
    focusable[0].focus();
  } else {
    dialog.setAttribute("tabindex", "-1");
    dialog.focus();
  }

  const onKeyDown = (event) => {
    if (event.key !== "Tab") return;
    const items = getFocusable();
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  dialog.addEventListener("keydown", onKeyDown);
  activeModalTrapCleanup = () => {
    dialog.removeEventListener("keydown", onKeyDown);
  };
}

export function renderModal(uiState) {
  const root = document.getElementById("modal-root");
  if (!root) return;

  if (!uiState.modal) {
    if (activeModalTrapCleanup) {
      activeModalTrapCleanup();
      activeModalTrapCleanup = null;
    }
    root.innerHTML = "";
    if (
      lastFocusedBeforeModal &&
      document.contains(lastFocusedBeforeModal)
    ) {
      lastFocusedBeforeModal.focus();
    }
    lastFocusedBeforeModal = null;
    return;
  }

  const state = getState();
  const now = Date.now();
  const modal = uiState.modal;

  if (modal.type === "slot-picker") {
    const offer = state.offers.find((o) => o.id === modal.offerId);
    if (!offer) {
      root.innerHTML = "";
      return;
    }
    const mentor = getMemberById(state, offer.mentorId);
    const balance = getBalance(state, state.selectedMemberId);
    const sortedSlots = offer.slots.slice().sort((a, b) => a.start - b.start);

    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="slot-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <div>
              <h3 id="slot-modal-title" class="modal-title">${escapeHtml(offer.title)}</h3>
              <p class="caption-text tabular-nums" style="margin: 4px 0 0;">
                ${escapeHtml(mentor ? mentor.name : "")} · ${offer.duration} min · ${
      offer.cost
    } credit${offer.cost === 1 ? "" : "s"}
              </p>
            </div>
            <button type="button" class="btn btn-secondary btn-icon-sm" data-action="close-modal" aria-label="Close modal">${closeSvg(
              15
            )}</button>
          </div>

          <div class="modal-body">
            <div class="inline-alert inline-alert-info tabular-nums">
              <span>Available balance: <strong>${balance} credit${
      balance === 1 ? "" : "s"
    }</strong></span>
            </div>

            ${
              modal.error
                ? `<div class="inline-alert inline-alert-error" role="alert">${alertCircleSvg(
                    16
                  )}<span>${escapeHtml(modal.error)}</span></div>`
                : ""
            }

            <div class="slot-picker-list" role="radiogroup" aria-label="Select a time slot">
              ${sortedSlots
                .map((slot) => {
                  const isPast = slot.start <= now;
                  const isBooked = slot.bookingId !== null;
                  const disabled = isPast || isBooked;
                  const checked = !disabled && modal.selectedSlotId === slot.id;
                  const labelText = isBooked
                    ? `<span class="badge badge-muted">Booked</span>`
                    : isPast
                    ? `<span class="badge badge-muted">Past</span>`
                    : `<span class="badge badge-success">Open</span>`;

                  return `
                    <label class="slot-option ${disabled ? "disabled" : ""}">
                      <span class="slot-option-left">
                        <input
                          type="radio"
                          name="slot-choice"
                          value="${escapeHtml(slot.id)}"
                          ${disabled ? "disabled" : ""}
                          ${checked ? "checked" : ""}
                        />
                        <span class="tabular-nums">${escapeHtml(
                          formatDateTime(slot.start)
                        )}</span>
                      </span>
                      ${labelText}
                    </label>
                  `;
                })
                .join("")}
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
            <button type="button" class="btn btn-primary" data-action="confirm-booking">Confirm Booking</button>
          </div>
        </div>
      </div>
    `;
    setupModalFocusTrap(root);
    return;
  }

  if (modal.type === "booking-confirm") {
    const { booking } = modal;
    const mentor = getMemberById(state, booking.mentorId);
    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <div class="confirm-header-group">
              <span class="confirm-check-circle" aria-hidden="true">${checkCircleSvg(
                20
              )}</span>
              <div>
                <h3 id="confirm-modal-title" class="modal-title">Booking confirmed</h3>
                <p class="caption-text" style="margin: 2px 0 0;">Your session slot has been reserved.</p>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-icon-sm" data-action="close-modal" aria-label="Close modal">${closeSvg(
              15
            )}</button>
          </div>
          <div class="modal-body">
            <dl class="summary-kv">
              <dt>Booking ID</dt>
              <dd><code class="mono-inline">${escapeHtml(booking.id)}</code></dd>
              <dt>Skill</dt>
              <dd>${escapeHtml(booking.skillTitle)}</dd>
              <dt>Mentor</dt>
              <dd>${escapeHtml(mentor ? mentor.name : "")}</dd>
              <dt>Time</dt>
              <dd class="tabular-nums">${escapeHtml(
                formatDateTime(booking.start)
              )} (${booking.duration} min)</dd>
              <dt>Credits charged</dt>
              <dd class="tabular-nums">${booking.cost} credit${
      booking.cost === 1 ? "" : "s"
    }</dd>
            </dl>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="go-sessions">View My Sessions</button>
            <button type="button" class="btn btn-primary" data-action="close-modal">Done</button>
          </div>
        </div>
      </div>
    `;
    setupModalFocusTrap(root);
    return;
  }

  if (modal.type === "cancel-confirm") {
    const booking = state.bookings.find((b) => b.id === modal.bookingId);
    if (!booking) {
      root.innerHTML = "";
      return;
    }
    const { refund, isFull } = getCancelRefundPreview(booking, now);
    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="cancel-modal-title" class="modal-title">Cancel session?</h3>
            <button type="button" class="btn btn-secondary btn-icon-sm" data-action="close-modal" aria-label="Close modal">${closeSvg(
              15
            )}</button>
          </div>
          <div class="modal-body">
            <p style="margin: 0;">
              Are you sure you want to cancel <strong>${escapeHtml(
                booking.skillTitle
              )}</strong> (<code class="mono-inline">${escapeHtml(
      booking.id
    )}</code>)?
            </p>
            <div class="inline-alert inline-alert-info">
              <span>${
                isFull
                  ? `Cancelling 2+ hours before start: you will receive a <strong>full refund of ${refund} credit${
                      refund === 1 ? "" : "s"
                    }</strong>.`
                  : `Cancelling less than 2 hours before start: you will receive a <strong>50% refund of ${refund} credit${
                      refund === 1 ? "" : "s"
                    }</strong> (out of ${booking.cost}).`
              }</span>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">Keep Session</button>
            <button
              type="button"
              class="btn btn-danger-solid"
              data-action="confirm-cancel"
              data-booking-id="${escapeHtml(booking.id)}"
            >Confirm Cancel</button>
          </div>
        </div>
      </div>
    `;
    setupModalFocusTrap(root);
    return;
  }

  if (modal.type === "reset-confirm") {
    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="reset-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="reset-modal-title" class="modal-title">Reset demo data?</h3>
            <button type="button" class="btn btn-secondary btn-icon-sm" data-action="close-modal" aria-label="Close modal">${closeSvg(
              15
            )}</button>
          </div>
          <div class="modal-body">
            <p style="margin: 0; color: var(--muted);">
              This clears saved localStorage state and restores fresh seed data relative to the current time.
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
            <button type="button" class="btn btn-danger-solid" data-action="confirm-reset">Reset Demo</button>
          </div>
        </div>
      </div>
    `;
    setupModalFocusTrap(root);
  }
}

export function renderApp(uiState) {
  renderHeader(uiState);
  const main = document.getElementById("app-main");
  if (!main) return;

  if (uiState.activeTab === "marketplace") {
    main.innerHTML = renderMarketplace(uiState);
    renderMarketplaceResults(uiState);
  } else if (uiState.activeTab === "wallet") {
    main.innerHTML = renderWallet();
  } else if (uiState.activeTab === "sessions") {
    main.innerHTML = renderMySessions(uiState);
  } else if (uiState.activeTab === "mentor") {
    main.innerHTML = renderMentorDesk(uiState);
  }

  renderModal(uiState);
}
