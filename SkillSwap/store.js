export const STORAGE_KEY = "skillswap_v1";
export const STARTING_CREDITS = 10;

export const CATEGORIES = [
  "Programming",
  "Languages",
  "Music",
  "Design",
  "Academics",
  "Life Skills",
];

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const DURATIONS = [30, 60];

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/**
 * Generates deterministic seed data relative to `now` so every time-based
 * test case (past session, 90m refund, 5h refund, overlap, fully booked)
 * works cleanly on first load and after Reset Demo.
 */
export function createSeedState(now = Date.now()) {
  const base = Math.floor(now / MIN) * MIN;

  const members = [
    { id: "m1", name: "Aarav" },
    { id: "m2", name: "Meera" },
    { id: "m3", name: "Rohan" },
    { id: "m4", name: "Sana" },
    { id: "m5", name: "Kabir" },
    { id: "m6", name: "Isha" },
  ];

  const overlapTime = base + 26 * HOUR;

  const offers = [
    {
      id: "o1",
      title: "JavaScript Async & Promises",
      mentorId: "m1",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      cost: 2,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o1-s1", start: base - 20 * MIN, bookingId: "SS-1001" },
        { id: "o1-s2", start: base + 1 * DAY + 2 * HOUR, bookingId: null },
        { id: "o1-s3", start: base + 3 * DAY + 4 * HOUR, bookingId: null },
        { id: "o1-s4", start: base + 5 * DAY + 1 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o2",
      title: "Conversational Spanish Basics",
      mentorId: "m2",
      category: "Languages",
      level: "Beginner",
      duration: 30,
      cost: 2,
      ratingSum: 4,
      ratingCount: 1,
      slots: [
        { id: "o2-s1", start: base - 4 * DAY, bookingId: "SS-1002" },
        { id: "o2-s2", start: base + 6 * HOUR, bookingId: null },
        { id: "o2-s3", start: base + 2 * DAY + 3 * HOUR, bookingId: null },
        { id: "o2-s4", start: base + 4 * DAY + 5 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o3",
      title: "Acoustic Guitar Fingerpicking",
      mentorId: "m3",
      category: "Music",
      level: "Beginner",
      duration: 30,
      cost: 1,
      ratingSum: 5,
      ratingCount: 1,
      slots: [
        { id: "o3-s1", start: base - 3 * DAY, bookingId: "SS-1003" },
        { id: "o3-s2", start: base + 1 * DAY + 5 * HOUR, bookingId: null },
        { id: "o3-s3", start: base + 3 * DAY + 2 * HOUR, bookingId: null },
        { id: "o3-s4", start: base + 6 * DAY + 1 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o4",
      title: "UI Wireframing in Figma",
      mentorId: "m4",
      category: "Design",
      level: "Beginner",
      duration: 60,
      cost: 2,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o4-s1", start: overlapTime, bookingId: null },
        { id: "o4-s2", start: base + 2 * DAY + 6 * HOUR, bookingId: null },
        { id: "o4-s3", start: base + 4 * DAY + 2 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o5",
      title: "Calculus II Integration Clinic",
      mentorId: "m5",
      category: "Academics",
      level: "Intermediate",
      duration: 60,
      cost: 3,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o5-s1", start: base + 1 * DAY + 4 * HOUR, bookingId: null },
        { id: "o5-s2", start: base + 3 * DAY + 6 * HOUR, bookingId: null },
        { id: "o5-s3", start: base + 5 * DAY + 3 * HOUR, bookingId: null },
        { id: "o5-s4", start: base + 6 * DAY + 4 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o6",
      title: "Mindful Time-Blocking & Study Habits",
      mentorId: "m6",
      category: "Life Skills",
      level: "Beginner",
      duration: 30,
      cost: 2,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o6-s1", start: base - 2 * DAY, bookingId: "SS-1004" },
        { id: "o6-s2", start: base + 1 * DAY + 6 * HOUR, bookingId: null },
        { id: "o6-s3", start: base + 3 * DAY + 5 * HOUR, bookingId: null },
        { id: "o6-s4", start: base + 5 * DAY + 4 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o7",
      title: "Python Data Structures Workshop",
      mentorId: "m2",
      category: "Programming",
      level: "Intermediate",
      duration: 60,
      cost: 3,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o7-s1", start: base + 90 * MIN, bookingId: null },
        { id: "o7-s2", start: base + 5 * HOUR, bookingId: null },
        { id: "o7-s3", start: base + 2 * DAY + 1 * HOUR, bookingId: null },
        { id: "o7-s4", start: base + 4 * DAY + 4 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o8",
      title: "System Design & API Architecture",
      mentorId: "m1",
      category: "Programming",
      level: "Advanced",
      duration: 60,
      cost: 5,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o8-s1", start: base + 1 * DAY + 3 * HOUR, bookingId: null },
        { id: "o8-s2", start: base + 2 * DAY + 5 * HOUR, bookingId: null },
        { id: "o8-s3", start: base + 5 * DAY + 2 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o9",
      title: "French Pronunciation & Cafe Phrases",
      mentorId: "m3",
      category: "Languages",
      level: "Intermediate",
      duration: 30,
      cost: 1,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o9-s1", start: overlapTime, bookingId: null },
        { id: "o9-s2", start: base + 2 * DAY + 4 * HOUR, bookingId: null },
        { id: "o9-s3", start: base + 5 * DAY + 6 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o10",
      title: "Typography & Visual Hierarchy",
      mentorId: "m4",
      category: "Design",
      level: "Intermediate",
      duration: 60,
      cost: 4,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o10-s1", start: base + 1 * DAY + 7 * HOUR, bookingId: null },
        { id: "o10-s2", start: base + 3 * DAY + 1 * HOUR, bookingId: null },
        { id: "o10-s3", start: base + 6 * DAY + 2 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o11",
      title: "Music Theory & Chord Progressions",
      mentorId: "m6",
      category: "Music",
      level: "Advanced",
      duration: 60,
      cost: 5,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o11-s1", start: base + 2 * DAY + 2 * HOUR, bookingId: null },
        { id: "o11-s2", start: base + 4 * DAY + 1 * HOUR, bookingId: null },
        { id: "o11-s3", start: base + 6 * DAY + 5 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o12",
      title: "Linear Algebra & Eigenvalues",
      mentorId: "m5",
      category: "Academics",
      level: "Advanced",
      duration: 60,
      cost: 5,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o12-s1", start: base + 1 * DAY + 8 * HOUR, bookingId: null },
        { id: "o12-s2", start: base + 3 * DAY + 7 * HOUR, bookingId: null },
        { id: "o12-s3", start: base + 5 * DAY + 5 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o13",
      title: "Git Branching & Code Review Flow",
      mentorId: "m1",
      category: "Programming",
      level: "Beginner",
      duration: 30,
      cost: 1,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o13-s1", start: base + 8 * HOUR, bookingId: null },
        { id: "o13-s2", start: base + 2 * DAY + 7 * HOUR, bookingId: null },
        { id: "o13-s3", start: base + 4 * DAY + 6 * HOUR, bookingId: null },
      ],
    },
    {
      id: "o14",
      title: "Public Speaking & Pitch Prep",
      mentorId: "m5",
      category: "Life Skills",
      level: "Intermediate",
      duration: 60,
      cost: 2,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o14-s1", start: base + 2 * DAY, bookingId: "SS-1005" },
        { id: "o14-s2", start: base + 3 * DAY, bookingId: "SS-1006" },
        { id: "o14-s3", start: base + 4 * DAY, bookingId: "SS-1007" },
      ],
    },
    {
      id: "o15",
      title: "Resume & Portfolio Critique",
      mentorId: "m2",
      category: "Life Skills",
      level: "Beginner",
      duration: 30,
      cost: 4,
      ratingSum: 0,
      ratingCount: 0,
      slots: [
        { id: "o15-s1", start: base + 10 * HOUR, bookingId: null },
        { id: "o15-s2", start: base + 2 * DAY + 8 * HOUR, bookingId: null },
        { id: "o15-s3", start: base + 4 * DAY + 7 * HOUR, bookingId: null },
        { id: "o15-s4", start: base + 6 * DAY + 3 * HOUR, bookingId: null },
      ],
    },
  ];

  const bookings = [
    {
      id: "SS-1001",
      offerId: "o1",
      slotId: "o1-s1",
      learnerId: "m3",
      mentorId: "m1",
      skillTitle: "JavaScript Async & Promises",
      start: base - 20 * MIN,
      duration: 60,
      cost: 2,
      status: "Booked",
      rating: null,
      createdAt: base - 1 * DAY,
    },
    {
      id: "SS-1002",
      offerId: "o2",
      slotId: "o2-s1",
      learnerId: "m5",
      mentorId: "m2",
      skillTitle: "Conversational Spanish Basics",
      start: base - 4 * DAY,
      duration: 30,
      cost: 2,
      status: "Completed",
      rating: 4,
      createdAt: base - 5 * DAY,
    },
    {
      id: "SS-1003",
      offerId: "o3",
      slotId: "o3-s1",
      learnerId: "m4",
      mentorId: "m3",
      skillTitle: "Acoustic Guitar Fingerpicking",
      start: base - 3 * DAY,
      duration: 30,
      cost: 1,
      status: "Completed",
      rating: 5,
      createdAt: base - 4 * DAY,
    },
    {
      id: "SS-1004",
      offerId: "o6",
      slotId: "o6-s1",
      learnerId: "m2",
      mentorId: "m6",
      skillTitle: "Mindful Time-Blocking & Study Habits",
      start: base - 2 * DAY,
      duration: 30,
      cost: 2,
      status: "Completed",
      rating: null,
      createdAt: base - 3 * DAY,
    },
    {
      id: "SS-1005",
      offerId: "o14",
      slotId: "o14-s1",
      learnerId: "m3",
      mentorId: "m5",
      skillTitle: "Public Speaking & Pitch Prep",
      start: base + 2 * DAY,
      duration: 60,
      cost: 2,
      status: "Booked",
      rating: null,
      createdAt: base - 12 * HOUR,
    },
    {
      id: "SS-1006",
      offerId: "o14",
      slotId: "o14-s2",
      learnerId: "m4",
      mentorId: "m5",
      skillTitle: "Public Speaking & Pitch Prep",
      start: base + 3 * DAY,
      duration: 60,
      cost: 2,
      status: "Booked",
      rating: null,
      createdAt: base - 10 * HOUR,
    },
    {
      id: "SS-1007",
      offerId: "o14",
      slotId: "o14-s3",
      learnerId: "m6",
      mentorId: "m5",
      skillTitle: "Public Speaking & Pitch Prep",
      start: base + 4 * DAY,
      duration: 60,
      cost: 2,
      status: "Booked",
      rating: null,
      createdAt: base - 8 * HOUR,
    },
  ];

  const ledger = [
    {
      id: "L-1001",
      memberId: "m5",
      type: "booking",
      amount: -2,
      bookingId: "SS-1002",
      description: 'Booked "Conversational Spanish Basics"',
      timestamp: base - 5 * DAY,
    },
    {
      id: "L-1002",
      memberId: "m2",
      type: "earning",
      amount: 2,
      bookingId: "SS-1002",
      description: 'Earned from "Conversational Spanish Basics"',
      timestamp: base - 4 * DAY + 30 * MIN,
    },
    {
      id: "L-1003",
      memberId: "m4",
      type: "booking",
      amount: -1,
      bookingId: "SS-1003",
      description: 'Booked "Acoustic Guitar Fingerpicking"',
      timestamp: base - 4 * DAY,
    },
    {
      id: "L-1004",
      memberId: "m3",
      type: "earning",
      amount: 1,
      bookingId: "SS-1003",
      description: 'Earned from "Acoustic Guitar Fingerpicking"',
      timestamp: base - 3 * DAY + 30 * MIN,
    },
    {
      id: "L-1005",
      memberId: "m2",
      type: "booking",
      amount: -2,
      bookingId: "SS-1004",
      description: 'Booked "Mindful Time-Blocking & Study Habits"',
      timestamp: base - 3 * DAY,
    },
    {
      id: "L-1006",
      memberId: "m6",
      type: "earning",
      amount: 2,
      bookingId: "SS-1004",
      description: 'Earned from "Mindful Time-Blocking & Study Habits"',
      timestamp: base - 2 * DAY + 30 * MIN,
    },
    {
      id: "L-1007",
      memberId: "m3",
      type: "booking",
      amount: -2,
      bookingId: "SS-1001",
      description: 'Booked "JavaScript Async & Promises"',
      timestamp: base - 1 * DAY,
    },
    {
      id: "L-1008",
      memberId: "m3",
      type: "booking",
      amount: -2,
      bookingId: "SS-1005",
      description: 'Booked "Public Speaking & Pitch Prep"',
      timestamp: base - 12 * HOUR,
    },
    {
      id: "L-1009",
      memberId: "m4",
      type: "booking",
      amount: -2,
      bookingId: "SS-1006",
      description: 'Booked "Public Speaking & Pitch Prep"',
      timestamp: base - 10 * HOUR,
    },
    {
      id: "L-1010",
      memberId: "m6",
      type: "booking",
      amount: -2,
      bookingId: "SS-1007",
      description: 'Booked "Public Speaking & Pitch Prep"',
      timestamp: base - 8 * HOUR,
    },
  ];

  return {
    version: 1,
    selectedMemberId: "m1",
    theme: "light",
    members,
    offers,
    bookings,
    ledger,
  };
}

let currentState = null;

function isValidState(data) {
  return (
    data &&
    typeof data === "object" &&
    Array.isArray(data.members) &&
    data.members.length > 0 &&
    Array.isArray(data.offers) &&
    Array.isArray(data.bookings) &&
    Array.isArray(data.ledger) &&
    typeof data.selectedMemberId === "string"
  );
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidState(parsed)) {
        if (!parsed.members.some((m) => m.id === parsed.selectedMemberId)) {
          parsed.selectedMemberId = parsed.members[0].id;
        }
        if (parsed.theme !== "dark" && parsed.theme !== "light") {
          parsed.theme = "light";
        }
        currentState = parsed;
        return currentState;
      }
    }
  } catch {
    // Ignore corrupt localStorage and recreate fresh seed state.
  }
  currentState = createSeedState();
  saveState(currentState);
  return currentState;
}

export function saveState(state = currentState) {
  if (!state) return;
  currentState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments.
  }
}

export function getState() {
  if (!currentState) {
    return loadState();
  }
  return currentState;
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  currentState = createSeedState();
  saveState(currentState);
  return currentState;
}
