// ============================================================
// SPACED REPETITION — SM-2 Algorithm
// Schedules opening reviews based on performance history.
// All data is persisted to localStorage under the key "chess_sr".
// ============================================================

const STORAGE_KEY = "chess_sr_v1";

/**
 * A card looks like:
 * {
 *   id: string,          // opening ECO + name slug
 *   interval: number,    // days until next review
 *   ease: number,        // multiplier (2.5 default)
 *   nextReview: number,  // Unix timestamp (ms)
 *   reviewCount: number, // total times reviewed
 *   correctCount: number,
 * }
 */

function cardId(opening) {
  return `${opening.eco}_${opening.name.replace(/\s/g, "_")}`;
}

function loadAllCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAllCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // storage full or unavailable — fail silently
  }
}

/** Get or create a card for an opening */
export function getCard(opening) {
  const cards = loadAllCards();
  const id = cardId(opening);
  if (!cards[id]) {
    cards[id] = {
      id,
      interval: 1,
      ease: 2.5,
      nextReview: Date.now(), // due immediately (new card)
      reviewCount: 0,
      correctCount: 0,
    };
    saveAllCards(cards);
  }
  return cards[id];
}

/**
 * Record the result of a quiz session.
 * @param {object} opening - The opening object
 * @param {boolean} correct - true if user got it right without hints
 */
export function recordResult(opening, correct) {
  const cards = loadAllCards();
  const id = cardId(opening);
  const card = cards[id] || {
    id,
    interval: 1,
    ease: 2.5,
    nextReview: Date.now(),
    reviewCount: 0,
    correctCount: 0,
  };

  card.reviewCount += 1;

  if (correct) {
    card.correctCount += 1;
    // SM-2: increase interval
    if (card.reviewCount === 1) {
      card.interval = 1;
    } else if (card.reviewCount === 2) {
      card.interval = 6;
    } else {
      card.interval = Math.round(card.interval * card.ease);
    }
    // Clamp ease between 1.3 and 2.5
    card.ease = Math.min(2.5, Math.max(1.3, card.ease + 0.1));
  } else {
    // Wrong: reset interval, reduce ease
    card.interval = 1;
    card.ease = Math.max(1.3, card.ease - 0.2);
  }

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  card.nextReview = Date.now() + card.interval * MS_PER_DAY;

  cards[id] = card;
  saveAllCards(cards);
  return card;
}

/**
 * Returns openings sorted by review priority:
 * 1. Overdue cards first (most overdue = highest priority)
 * 2. New cards (never reviewed) next
 * 3. Future cards last
 */
export function getSortedByPriority(openings) {
  const cards = loadAllCards();
  const now = Date.now();

  return [...openings].sort((a, b) => {
    const ca = cards[cardId(a)];
    const cb = cards[cardId(b)];

    // New cards (no history) have nextReview = 0 conceptually
    const nextA = ca ? ca.nextReview : 0;
    const nextB = cb ? cb.nextReview : 0;

    // Sort by nextReview ascending (most overdue first)
    return nextA - nextB;
  });
}

/** Count how many openings are due for review today */
export function countDueToday(openings) {
  const cards = loadAllCards();
  const now = Date.now();
  return openings.filter((opening) => {
    const card = cards[cardId(opening)];
    return !card || card.nextReview <= now;
  }).length;
}

/** Get retention percentage for an opening (0-100) */
export function getRetention(opening) {
  const card = getCard(opening);
  if (card.reviewCount === 0) return null;
  return Math.round((card.correctCount / card.reviewCount) * 100);
}

/** Reset all SR data (for testing or user request) */
export function resetAllProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Export raw stats for all openings (for the progress dashboard) */
export function getAllStats(openings) {
  const cards = loadAllCards();
  const now = Date.now();
  return openings.map((opening) => {
    const card = cards[cardId(opening)] || null;
    const isDue = !card || card.nextReview <= now;
    const daysUntilReview = card
      ? Math.max(0, Math.ceil((card.nextReview - now) / (24 * 60 * 60 * 1000)))
      : 0;
    return {
      opening,
      card,
      isDue,
      daysUntilReview,
      retention: card && card.reviewCount > 0
        ? Math.round((card.correctCount / card.reviewCount) * 100)
        : null,
    };
  });
}
