export const DAILY_AFFIRMATIONS = [
  "I am worthy of love, rest, and peace — exactly as I am today.",
  "Every breath I take is a reminder that I am alive and that matters.",
  "I choose to release what I cannot control and embrace what I can.",
  "My feelings are valid. My journey is valid. I am enough.",
  "Today, I give myself permission to be imperfect and still worthy.",
  "I am becoming a better version of myself, one day at a time.",
  "My mind deserves the same care and attention as my body.",
  "I carry within me the strength to face whatever today brings.",
  "Healing is not linear, and that's perfectly okay.",
  "I am allowed to take up space. I am allowed to be here.",
  "Small steps still move me forward. Progress is progress.",
  "I choose thoughts that nourish, not punish, my soul.",
  "In this moment, I am safe. I am grounded. I am at peace.",
  "My past does not define my future — I write my own story.",
  "I deserve kindness from myself, especially on hard days.",
  "My sensitivity is a strength, not a weakness.",
  "I am learning, growing, and that's something to celebrate.",
  "Rest is not laziness — it's a vital part of my wellness.",
  "I trust my journey, even when the path feels unclear.",
  "Today I choose myself — my wellbeing, my peace, my joy.",
];

export function getTodaysAffirmation(): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      (1000 * 60 * 60 * 24)
  );
  return DAILY_AFFIRMATIONS[dayOfYear % DAILY_AFFIRMATIONS.length];
}
