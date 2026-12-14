import {
  CATEGORIES,
  DURATIONS,
  LEVELS,
  STARTING_CREDITS,
  getState,
  saveState,
} from "./store.js";

function generateShortCode(existingIds, prefix) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 50; attempt += 1) {
    let code = "";
    for (let i = 0; i < 4; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `${prefix}${code}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `${prefix}${Date.now().toString(36).toUpperCase()}`;
}

export function getMemberById(state, memberId) {
  return state.members.find((m) => m.id === memberId) || null;
}

export function getLedgerTotal(state, memberId) {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export function getBalance(state, memberId) {
  return STARTING_CREDITS + getLedgerTotal(state, memberId);
}

export function getMemberLedgerWithRunningBalance(state, memberId) {
  const entries = state.ledger
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => entry.memberId === memberId)
    .sort((a, b) => {
      if (a.entry.timestamp !== b.entry.timestamp) {
        return a.entry.timestamp - b.entry.timestamp;
      }
      return a.idx - b.idx;
    });

  let running = STARTING_CREDITS;
  const withRunning = entries.map(({ entry }) => {
    running += entry.amount;
    return {
      ...entry,
      runningBalance: running,
    };
  });

  return withRunning.reverse();
}

export function getActiveBookings(state, memberId) {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === "Booked"
  );
}

export function getOfferAverageRating(offer) {
  if (!offer || offer.ratingCount === 0) return null;
  return offer.ratingSum / offer.ratingCount;
}

export function getOfferOpenSlots(offer, now = Date.now()) {
  return offer.slots.filter(
    (slot) => slot.bookingId === null && slot.start > now
  );
}

export function setSelectedMember(memberId) {
  const state = getState();
  if (!getMemberById(state, memberId)) {
    return { ok: false, message: "Selected member not found." };
  }
  state.selectedMemberId = memberId;
  saveState(state);
  return { ok: true, memberId };
}

export function toggleTheme() {
  const state = getState();
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState(state);
  return state.theme;
}

export function bookSlot(learnerId, offerId, slotId, now = Date.now()) {
  const state = getState();
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, message: "Learner not found." };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, message: "Offer not found." };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, message: "Selected slot not found." };
  }

  // 1. Own offer
  if (offer.mentorId === learnerId) {
    return { ok: false, message: "You cannot book your own offer." };
  }

  // 2. Slot is in the past
  if (slot.start <= now) {
    return { ok: false, message: "This slot is in the past." };
  }

  // 3. Slot already taken
  if (slot.bookingId !== null) {
    return { ok: false, message: "This slot is no longer available." };
  }

  // 4. Not enough credits
  const balance = getBalance(state, learnerId);
  if (balance < offer.cost) {
    return {
      ok: false,
      message: `Not enough credits. You need ${offer.cost} but have ${balance}.`,
    };
  }

  // 5. Max 3 active bookings
  const activeBookings = getActiveBookings(state, learnerId);
  if (activeBookings.length >= 3) {
    return {
      ok: false,
      message: "Booking limit reached (max 3 active bookings).",
    };
  }

  // 6. Time overlap with another active booking of the same learner
  const newStart = slot.start;
  const newEnd = slot.start + offer.duration * 60 * 1000;
  const hasOverlap = activeBookings.some((existing) => {
    const existingStart = existing.start;
    const existingEnd = existing.start + existing.duration * 60 * 1000;
    return newStart < existingEnd && existingStart < newEnd;
  });

  if (hasOverlap) {
    return {
      ok: false,
      message: "This overlaps with another session you have booked.",
    };
  }

  const bookingIds = new Set(state.bookings.map((b) => b.id));
  const bookingId = generateShortCode(bookingIds, "SS-");

  const ledgerIds = new Set(state.ledger.map((l) => l.id));
  const ledgerId = generateShortCode(ledgerIds, "L-");

  const booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    start: slot.start,
    duration: offer.duration,
    cost: offer.cost,
    status: "Booked",
    rating: null,
    createdAt: now,
  };

  slot.bookingId = booking.id;
  state.bookings.push(booking);

  state.ledger.push({
    id: ledgerId,
    memberId: learnerId,
    type: "booking",
    amount: -offer.cost,
    bookingId: booking.id,
    description: `Booked "${offer.title}"`,
    timestamp: now,
  });

  saveState(state);
  return {
    ok: true,
    booking,
    message: `Booked "${offer.title}" (${booking.id}).`,
  };
}

export function getCancelRefundPreview(booking, now = Date.now()) {
  const hoursBeforeStart = (booking.start - now) / (60 * 60 * 1000);
  const isFull = hoursBeforeStart >= 2;
  const refund = isFull ? booking.cost : Math.floor(booking.cost * 0.5);
  return {
    refund,
    hoursBeforeStart,
    isFull,
  };
}

export function cancelBooking(learnerId, bookingId, now = Date.now()) {
  const state = getState();
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: "Booking not found." };
  }

  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      message: "Only the learner who booked this session can cancel it.",
    };
  }

  if (booking.status === "Completed") {
    return { ok: false, message: "Completed sessions cannot be cancelled." };
  }

  if (booking.status === "Cancelled") {
    return { ok: false, message: "This session is already cancelled." };
  }

  const { refund } = getCancelRefundPreview(booking, now);

  booking.status = "Cancelled";

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (offer) {
    const slot = offer.slots.find((s) => s.id === booking.slotId);
    if (slot) {
      slot.bookingId = null;
    }
  }

  if (refund > 0) {
    const ledgerIds = new Set(state.ledger.map((l) => l.id));
    const ledgerId = generateShortCode(ledgerIds, "L-");
    state.ledger.push({
      id: ledgerId,
      memberId: learnerId,
      type: "refund",
      amount: refund,
      bookingId: booking.id,
      description: `Refund for "${booking.skillTitle}"`,
      timestamp: now,
    });
  }

  saveState(state);
  return {
    ok: true,
    refund,
    booking,
    message:
      refund > 0
        ? `Session cancelled. Refunded ${refund} credit${refund === 1 ? "" : "s"}.`
        : "Session cancelled. 0 credits refunded.",
  };
}

export function rateBooking(learnerId, bookingId, rating) {
  const state = getState();
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: "Booking not found." };
  }

  if (booking.learnerId !== learnerId) {
    return {
      ok: false,
      message: "Only the learner who booked this session can rate it.",
    };
  }

  if (booking.status !== "Completed") {
    return { ok: false, message: "Only completed sessions can be rated." };
  }

  if (booking.rating !== null) {
    return { ok: false, message: "You have already rated this session." };
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return {
      ok: false,
      message: "Please choose a rating between 1 and 5 stars.",
    };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, message: "Related offer not found." };
  }

  booking.rating = numericRating;
  offer.ratingSum += numericRating;
  offer.ratingCount += 1;

  saveState(state);
  return {
    ok: true,
    booking,
    offer,
    message: `Submitted ${numericRating}/5 rating for "${booking.skillTitle}".`,
  };
}

export function createOffer(mentorId, input, now = Date.now()) {
  const state = getState();
  if (!getMemberById(state, mentorId)) {
    return {
      ok: false,
      message: "Mentor not found.",
      errors: { form: "Mentor not found." },
    };
  }

  const errors = {};
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 3) {
    errors.title = "Title must be at least 3 non-space characters.";
  }

  const category = typeof input.category === "string" ? input.category.trim() : "";
  if (!CATEGORIES.includes(category)) {
    errors.category = "Please select a valid category.";
  }

  const level = typeof input.level === "string" ? input.level.trim() : "";
  if (!LEVELS.includes(level)) {
    errors.level = "Please select a valid level.";
  }

  const durationRaw = String(input.duration ?? "").trim();
  const duration = Number(durationRaw);
  if (!durationRaw || !DURATIONS.includes(duration)) {
    errors.duration = "Duration must be 30 or 60 minutes.";
  }

  const costRaw = String(input.cost ?? "").trim();
  const cost = Number(costRaw);
  if (!costRaw || !Number.isInteger(cost) || cost < 1 || cost > 5) {
    errors.cost = "Credit cost must be a whole number from 1 to 5.";
  }

  const rawSlots = Array.isArray(input.slots) ? input.slots : [];
  const parsedTimestamps = [];
  const seenTimestamps = new Set();

  if (rawSlots.length === 0) {
    errors.slots = "Add at least one future time slot.";
  } else {
    for (let i = 0; i < rawSlots.length; i += 1) {
      const value = rawSlots[i];
      if (value === "" || value === null || value === undefined) {
        errors.slots = `Slot ${i + 1} is empty. Enter a valid date and time.`;
        break;
      }
      const ts = typeof value === "number" ? value : Date.parse(value);
      if (!Number.isFinite(ts)) {
        errors.slots = `Slot ${i + 1} has an invalid date.`;
        break;
      }
      if (ts <= now) {
        errors.slots = `Slot ${i + 1} is in the past. All slots must be in the future.`;
        break;
      }
      if (seenTimestamps.has(ts)) {
        errors.slots = "Duplicate time slots are not allowed.";
        break;
      }
      seenTimestamps.add(ts);
      parsedTimestamps.push(ts);
    }
  }

  if (Object.keys(errors).length > 0) {
    const firstError = Object.values(errors)[0];
    return { ok: false, message: firstError, errors };
  }

  parsedTimestamps.sort((a, b) => a - b);

  const offerIds = new Set(state.offers.map((o) => o.id));
  const offerId = generateShortCode(offerIds, "o-");

  const offer = {
    id: offerId,
    title,
    mentorId,
    category,
    level,
    duration,
    cost,
    ratingSum: 0,
    ratingCount: 0,
    slots: parsedTimestamps.map((ts, index) => ({
      id: `${offerId}-s${index + 1}`,
      start: ts,
      bookingId: null,
    })),
  };

  state.offers.unshift(offer);
  saveState(state);

  return {
    ok: true,
    offer,
    message: `Published "${offer.title}" with ${offer.slots.length} slot${
      offer.slots.length === 1 ? "" : "s"
    }.`,
  };
}

export function completeBooking(mentorId, bookingId, now = Date.now()) {
  const state = getState();
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: "Booking not found." };
  }

  if (booking.mentorId !== mentorId) {
    return {
      ok: false,
      message: "Only the offer's mentor can mark this session completed.",
    };
  }

  if (booking.status === "Cancelled") {
    return { ok: false, message: "Cancelled sessions cannot be completed." };
  }

  if (booking.status === "Completed") {
    return { ok: false, message: "Already completed." };
  }

  if (now < booking.start) {
    return { ok: false, message: "Session hasn't started yet." };
  }

  booking.status = "Completed";

  const ledgerIds = new Set(state.ledger.map((l) => l.id));
  const ledgerId = generateShortCode(ledgerIds, "L-");
  state.ledger.push({
    id: ledgerId,
    memberId: mentorId,
    type: "earning",
    amount: booking.cost,
    bookingId: booking.id,
    description: `Earned from "${booking.skillTitle}"`,
    timestamp: now,
  });

  saveState(state);
  return {
    ok: true,
    booking,
    message: `Marked "${booking.skillTitle}" completed. Earned ${booking.cost} credit${
      booking.cost === 1 ? "" : "s"
    }.`,
  };
}

export function getRecommendedOffers(state, memberId, now = Date.now()) {
  const bookedOfferIds = new Set(
    state.bookings
      .filter((b) => b.learnerId === memberId)
      .map((b) => b.offerId)
  );
  const preferredCategories = new Set(
    state.offers
      .filter((o) => bookedOfferIds.has(o.id))
      .map((o) => o.category)
  );

  if (preferredCategories.size === 0) return [];

  return state.offers
    .filter(
      (o) =>
        o.mentorId !== memberId &&
        preferredCategories.has(o.category) &&
        getOfferOpenSlots(o, now).length > 0 &&
        !bookedOfferIds.has(o.id)
    )
    .slice(0, 3);
}

export function getMentorLeaderboard(state) {
  const counts = new Map();
  for (const member of state.members) {
    counts.set(member.id, { member, completedCount: 0, creditsEarned: 0 });
  }
  for (const booking of state.bookings) {
    if (booking.status === "Completed" && counts.has(booking.mentorId)) {
      const row = counts.get(booking.mentorId);
      row.completedCount += 1;
      row.creditsEarned += booking.cost;
    }
  }
  return Array.from(counts.values()).sort((a, b) => {
    if (b.completedCount !== a.completedCount) {
      return b.completedCount - a.completedCount;
    }
    if (b.creditsEarned !== a.creditsEarned) {
      return b.creditsEarned - a.creditsEarned;
    }
    return a.member.name.localeCompare(b.member.name);
  });
}

export function verifyIntegrity(state = getState()) {
  const errors = [];
  const memberIds = new Set(state.members.map((m) => m.id));
  const memberBalances = {};

  // 1. Validate ledger entries & member balances
  for (const entry of state.ledger) {
    if (!memberIds.has(entry.memberId)) {
      errors.push(`Ledger entry ${entry.id} references unknown member ${entry.memberId}.`);
    }
    if (!Number.isInteger(entry.amount)) {
      errors.push(`Ledger entry ${entry.id} has non-integer amount ${entry.amount}.`);
    }
  }

  for (const member of state.members) {
    const ledgerSum = getLedgerTotal(state, member.id);
    const computed = STARTING_CREDITS + ledgerSum;
    const viaHelper = getBalance(state, member.id);
    memberBalances[member.name] = computed;
    if (computed !== viaHelper || !Number.isFinite(computed)) {
      errors.push(`Balance mismatch for ${member.name}: ${computed} vs ${viaHelper}.`);
    }
    if (computed < 0) {
      errors.push(`Negative balance for ${member.name}: ${computed}.`);
    }
  }

  // 2. Index slots and bookings for double-booking / orphan checks
  const slotMap = new Map();
  for (const offer of state.offers) {
    for (const slot of offer.slots) {
      slotMap.set(slot.id, { offer, slot });
    }
  }

  const activeBookingsBySlot = new Map();
  const bookingMap = new Map();

  for (const booking of state.bookings) {
    bookingMap.set(booking.id, booking);
    const slotInfo = slotMap.get(booking.slotId);

    if (booking.status === "Booked") {
      if (!slotInfo) {
        errors.push(`Booked session ${booking.id} points to missing slot ${booking.slotId}.`);
      } else {
        if (activeBookingsBySlot.has(booking.slotId)) {
          errors.push(
            `Double-booked slot ${booking.slotId}: ${activeBookingsBySlot.get(
              booking.slotId
            )} and ${booking.id}.`
          );
        } else {
          activeBookingsBySlot.set(booking.slotId, booking.id);
        }

        if (slotInfo.slot.bookingId !== booking.id) {
          errors.push(
            `Booking ${booking.id} has status Booked, but slot ${booking.slotId} has bookingId=${slotInfo.slot.bookingId}.`
          );
        }
      }
    }
  }

  // 3. Ensure no slot holds a bookingId for a missing or Cancelled booking
  for (const { offer, slot } of slotMap.values()) {
    if (slot.bookingId !== null) {
      const linked = bookingMap.get(slot.bookingId);
      if (!linked) {
        errors.push(`Offer ${offer.id} slot ${slot.id} references missing booking ${slot.bookingId}.`);
      } else if (linked.status === "Cancelled") {
        errors.push(`Offer ${offer.id} slot ${slot.id} still points to cancelled booking ${linked.id}.`);
      } else if (linked.slotId !== slot.id) {
        errors.push(`Slot ${slot.id} links to booking ${linked.id}, which points to ${linked.slotId}.`);
      }
    }
  }

  // 4. Verify offer ratings match completed rated bookings
  for (const offer of state.offers) {
    const rated = state.bookings.filter(
      (b) => b.offerId === offer.id && b.status === "Completed" && b.rating !== null
    );
    const expectedCount = rated.length;
    const expectedSum = rated.reduce((sum, b) => sum + b.rating, 0);
    if (offer.ratingCount !== expectedCount || offer.ratingSum !== expectedSum) {
      errors.push(
        `Rating mismatch on offer ${offer.id}: stored ${offer.ratingSum}/${offer.ratingCount}, expected ${expectedSum}/${expectedCount}.`
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    memberBalances,
  };
}
