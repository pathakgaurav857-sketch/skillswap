import { getState, loadState, resetState } from "./store.js";
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberById,
  getMemberLedgerWithRunningBalance,
  getOfferOpenSlots,
  rateBooking,
  setSelectedMember,
  toggleTheme,
  verifyIntegrity,
} from "./rules.js";
import {
  formatDateTime,
  renderApp,
  renderMarketplaceResults,
  renderModal,
  showToast,
} from "./ui.js";

function createInitialMentorForm() {
  return {
    title: "",
    category: "Programming",
    level: "Beginner",
    duration: "30",
    cost: "2",
    slots: [""],
    errors: {},
    formError: "",
  };
}

const uiState = {
  activeTab: "marketplace",
  filters: {
    search: "",
    category: "All",
    level: "All",
    sort: "cost-asc",
  },
  modal: null,
  ownOfferWarningId: null,
  selectedRatings: {},
  mentorForm: createInitialMentorForm(),
};

function render() {
  renderApp(uiState);
}

function exportWalletCsv() {
  const state = getState();
  const member = getMemberById(state, state.selectedMemberId);
  const entries = getMemberLedgerWithRunningBalance(state, state.selectedMemberId);
  if (entries.length === 0) return;

  const escapeCsv = (val) => `"${String(val ?? "").replaceAll('"', '""')}"`;
  const header = [
    "Date",
    "Type",
    "Amount",
    "Booking ID",
    "Description",
    "Running Balance",
  ];
  const rows = entries.map((e) => [
    formatDateTime(e.timestamp),
    e.type,
    e.amount,
    e.bookingId,
    e.description,
    e.runningBalance,
  ]);

  const csvContent = [header, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = (member ? member.name : "member").toLowerCase().replace(/\s+/g, "-");
  link.href = url;
  link.download = `skillswap-ledger-${slug}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Exported ledger CSV.", "success");
}

function openSlotPicker(offerId) {
  const state = getState();
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return;

  if (offer.mentorId === state.selectedMemberId) {
    uiState.ownOfferWarningId = offer.id;
    renderMarketplaceResults(uiState);
    showToast("You cannot book your own offer.", "error");
    return;
  }

  uiState.ownOfferWarningId = null;
  const openSlots = getOfferOpenSlots(offer, Date.now()).sort(
    (a, b) => a.start - b.start
  );

  uiState.modal = {
    type: "slot-picker",
    offerId: offer.id,
    selectedSlotId: openSlots.length > 0 ? openSlots[0].id : null,
    error: "",
  };
  renderModal(uiState);
}

function handleAction(actionEl) {
  const action = actionEl.dataset.action;
  const state = getState();

  if (action === "clear-filters") {
    uiState.filters = {
      search: "",
      category: "All",
      level: "All",
      sort: "cost-asc",
    };
    render();
    return;
  }

  if (action === "open-book") {
    openSlotPicker(actionEl.dataset.offerId);
    return;
  }

  if (action === "close-modal") {
    uiState.modal = null;
    renderModal(uiState);
    return;
  }

  if (action === "confirm-booking") {
    if (!uiState.modal || uiState.modal.type !== "slot-picker") return;
    if (!uiState.modal.selectedSlotId) {
      uiState.modal.error = "Please select an available time slot.";
      renderModal(uiState);
      return;
    }

    const result = bookSlot(
      state.selectedMemberId,
      uiState.modal.offerId,
      uiState.modal.selectedSlotId
    );
    if (!result.ok) {
      uiState.modal.error = result.message;
      renderModal(uiState);
      showToast(result.message, "error");
      return;
    }

    uiState.modal = { type: "booking-confirm", booking: result.booking };
    render();
    showToast(result.message, "success");
    return;
  }

  if (action === "go-sessions") {
    uiState.modal = null;
    uiState.activeTab = "sessions";
    render();
    return;
  }

  if (action === "go-marketplace") {
    uiState.activeTab = "marketplace";
    render();
    return;
  }

  if (action === "prompt-cancel") {
    uiState.modal = {
      type: "cancel-confirm",
      bookingId: actionEl.dataset.bookingId,
    };
    renderModal(uiState);
    return;
  }

  if (action === "confirm-cancel") {
    const bookingId = actionEl.dataset.bookingId;
    const result = cancelBooking(state.selectedMemberId, bookingId);
    uiState.modal = null;
    render();
    showToast(result.message, result.ok ? "success" : "error");
    return;
  }

  if (action === "select-star") {
    const bookingId = actionEl.dataset.bookingId;
    const star = Number(actionEl.dataset.star);
    uiState.selectedRatings[bookingId] = star;
    render();
    return;
  }

  if (action === "submit-rating") {
    const bookingId = actionEl.dataset.bookingId;
    const rating = uiState.selectedRatings[bookingId] || 0;
    const result = rateBooking(state.selectedMemberId, bookingId, rating);
    if (result.ok) {
      delete uiState.selectedRatings[bookingId];
      render();
      showToast(result.message, "success");
    } else {
      showToast(result.message, "error");
    }
    return;
  }

  if (action === "add-slot-row") {
    uiState.mentorForm.slots.push("");
    uiState.mentorForm.errors.slots = "";
    render();
    return;
  }

  if (action === "remove-slot-row") {
    const idx = Number(actionEl.dataset.slotIndex);
    uiState.mentorForm.slots.splice(idx, 1);
    uiState.mentorForm.errors.slots = "";
    render();
    return;
  }

  if (action === "complete-booking") {
    const bookingId = actionEl.dataset.bookingId;
    const result = completeBooking(state.selectedMemberId, bookingId);
    render();
    showToast(result.message, result.ok ? "success" : "error");
    return;
  }

  if (action === "export-csv") {
    exportWalletCsv();
    return;
  }

  if (action === "confirm-reset") {
    resetState();
    uiState.modal = null;
    uiState.ownOfferWarningId = null;
    uiState.selectedRatings = {};
    uiState.mentorForm = createInitialMentorForm();
    uiState.filters = {
      search: "",
      category: "All",
      level: "All",
      sort: "cost-asc",
    };
    render();
    showToast("Demo data reset to fresh seed state.", "info");
  }
}

function initEventListeners() {
  // Member dropdown
  const memberSelect = document.getElementById("member-select");
  if (memberSelect) {
    memberSelect.addEventListener("change", (event) => {
      const res = setSelectedMember(event.target.value);
      if (res.ok) {
        uiState.ownOfferWarningId = null;
        uiState.modal = null;
        uiState.mentorForm = createInitialMentorForm();
        render();
        const member = getMemberById(getState(), res.memberId);
        showToast(`Switched to ${member ? member.name : "member"}.`, "info");
      }
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById("theme-toggle-btn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      toggleTheme();
      render();
    });
  }

  // Reset Demo button
  const resetBtn = document.getElementById("reset-demo-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      uiState.modal = { type: "reset-confirm" };
      renderModal(uiState);
    });
  }

  // Navigation tabs
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      uiState.activeTab = tab.dataset.tab;
      uiState.ownOfferWarningId = null;
      render();
    });
  });

  // Delegated click actions across main & modals
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    if (target.classList.contains("modal-backdrop")) {
      uiState.modal = null;
      renderModal(uiState);
      return;
    }

    const actionEl = target.closest("[data-action]");
    if (actionEl) {
      handleAction(actionEl);
    }
  });

  // Delegated input & change listeners for filters, slot picker, and mentor form
  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.id === "search-input") {
      uiState.filters.search = target.value;
      renderMarketplaceResults(uiState);
      return;
    }

    if (target.id === "offer-title") {
      uiState.mentorForm.title = target.value;
      return;
    }

    if (target.id === "offer-cost") {
      uiState.mentorForm.cost = target.value;
      return;
    }

    if (target.dataset.slotIndex !== undefined) {
      const idx = Number(target.dataset.slotIndex);
      uiState.mentorForm.slots[idx] = target.value;
    }
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.id === "category-filter" && target instanceof HTMLSelectElement) {
      uiState.filters.category = target.value;
      renderMarketplaceResults(uiState);
      return;
    }

    if (target.id === "level-filter" && target instanceof HTMLSelectElement) {
      uiState.filters.level = target.value;
      renderMarketplaceResults(uiState);
      return;
    }

    if (target.id === "sort-select" && target instanceof HTMLSelectElement) {
      uiState.filters.sort = target.value;
      renderMarketplaceResults(uiState);
      return;
    }

    if (
      target instanceof HTMLInputElement &&
      target.name === "slot-choice" &&
      uiState.modal &&
      uiState.modal.type === "slot-picker"
    ) {
      uiState.modal.selectedSlotId = target.value;
      uiState.modal.error = "";
      return;
    }

    if (target.id === "offer-category" && target instanceof HTMLSelectElement) {
      uiState.mentorForm.category = target.value;
      return;
    }

    if (target.id === "offer-level" && target instanceof HTMLSelectElement) {
      uiState.mentorForm.level = target.value;
      return;
    }

    if (target.id === "offer-duration" && target instanceof HTMLSelectElement) {
      uiState.mentorForm.duration = target.value;
    }
  });

  // Mentor form submission
  document.addEventListener("submit", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLFormElement) || target.id !== "create-offer-form") {
      return;
    }
    event.preventDefault();

    const state = getState();
    const form = uiState.mentorForm;
    const result = createOffer(state.selectedMemberId, {
      title: form.title,
      category: form.category,
      level: form.level,
      duration: form.duration,
      cost: form.cost,
      slots: form.slots,
    });

    if (!result.ok) {
      form.errors = result.errors || {};
      form.formError = result.message;
      render();
      showToast(result.message, "error");
      return;
    }

    uiState.mentorForm = createInitialMentorForm();
    render();
    showToast(result.message, "success");
  });

  // Keyboard Escape closes active modal
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && uiState.modal) {
      uiState.modal = null;
      renderModal(uiState);
    }
  });
}

// Bootstrap
loadState();
window.verifyIntegrity = () => verifyIntegrity(getState());
initEventListeners();
render();
