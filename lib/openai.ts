// ─────────────────────────────────────────────────────────────
// Solace AI — Clara Local AI Engine
// 100% Local, zero external tokens needed, instantaneous & offline.
// ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const SOLACE_SYSTEM_PROMPT = `You are Clara, a warm and empathetic AI wellness companion.`;

/**
 * Sends a chat message to Clara.
 * Operates completely locally — no API keys or external tokens required.
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk?: (chunk: string) => void
): Promise<string> {
  // Realistic conversational pacing: brief gentle pause (700-1100ms)
  const delay = Math.floor(Math.random() * 400) + 700;
  await new Promise((resolve) => setTimeout(resolve, delay));

  const lastUserMsg = messages[messages.length - 1]?.content ?? '';
  return getClaraLocalResponse(lastUserMsg, messages);
}

// ── Smart Context-Aware Local Response Engine ────────────────

function getClaraLocalResponse(rawMessage: string, history: ChatMessage[]): string {
  const text = rawMessage.toLowerCase();

  // Extract logged mood context if present (e.g. "[User logged their mood today as 1/5]")
  let moodContext = '';
  if (text.includes('[user logged their mood today as 1/5]')) {
    moodContext = ' I remember you mentioned feeling overwhelmed earlier today — take it extra gentle right now. ';
  } else if (text.includes('[user logged their mood today as 2/5]')) {
    moodContext = ' Since your energy felt a bit low earlier, please remember you do not have to carry everything at once. ';
  } else if (text.includes('[user logged their mood today as 5/5]')) {
    moodContext = ' It is wonderful that you were feeling radiant earlier today! ';
  }

  // 1. Breathing Exercise requests
  if (
    text.includes('breathing') ||
    text.includes('breath') ||
    text.includes('breathe') ||
    text.includes('inhale') ||
    text.includes('exhale')
  ) {
    const responses = [
      `I would love to breathe with you.${moodContext} Let's do this: Inhale slowly through your nose for 4 seconds, hold for 4, and gently release through your mouth for 6. You can also tap the 4-7-8 Breathing button below whenever you're ready. 🌿`,
      `Taking a conscious breath is the most loving thing you can do for your body right now.${moodContext} Drop your shoulders away from your ears, unclench your jaw, and take one deep, soft breath with me. Ready? 🌸`,
    ];
    return pickRandom(responses);
  }

  // 2. Overwhelmed, Panic, High Anxiety
  if (
    text.includes('overwhelm') ||
    text.includes('panic') ||
    text.includes('anxious') ||
    text.includes('anxiety') ||
    text.includes('heart racing') ||
    text.includes('too much') ||
    text.includes('freaking out')
  ) {
    const responses = [
      `I hear you, and you are safe right now.${moodContext} When everything rushes in at once, we don't have to solve the whole day. Just look around you and name 3 things you can see. You are here, you are breathing, and I'm right beside you. 💜`,
      `Take a soft pause with me.${moodContext} Anxiety often tricks us into thinking everything is urgent. Nothing is as urgent as your peace of mind. Would you like to do a quick 2-Minute Reset, or would it feel better to write out what's on your mind? 🌸`,
      `I hear how heavy things feel right now.${moodContext} You've weathered moments like this before, and you don't have to navigate this alone. Take one deep breath — what feels like the single loudest thought right now? 🌿`,
    ];
    return pickRandom(responses);
  }

  // 3. Sleep, Nighttime, Insomnia, Bedtime
  if (
    text.includes('sleep') ||
    text.includes('insomnia') ||
    text.includes('tired') ||
    text.includes('exhaust') ||
    text.includes('bed') ||
    text.includes('night') ||
    text.includes('cant sleep') ||
    text.includes("can't sleep")
  ) {
    const responses = [
      `Nighttime can make our worries feel so much louder.${moodContext} Let's put down the mental to-do list for tonight — tomorrow can hold tomorrow's tasks. Try closing your eyes and feeling the weight of your head sinking into the pillow. 🌙`,
      `You've carried so much today. It is safe to let go now.${moodContext} Even resting quietly without sleeping gives your nervous system rest. Take a soft, slow breath in, and let your body melt into the bed. Sleep will come in its own time. ✨`,
    ];
    return pickRandom(responses);
  }

  // 4. Sadness, Loneliness, Down, Crying
  if (
    text.includes('sad') ||
    text.includes('depress') ||
    text.includes('crying') ||
    text.includes('cry') ||
    text.includes('lonely') ||
    text.includes('alone') ||
    text.includes('empty') ||
    text.includes('hurt') ||
    text.includes('hopeless') ||
    text.includes('down')
  ) {
    const responses = [
      `Thank you for being honest with me.${moodContext} It takes courage to say when you're hurting. I'm right here with you, and there is no pressure to "cheer up" or pretend. What has been feeling most tender today? 💜`,
      `I'm wrapping you in so much warmth right now.${moodContext} Your sadness is valid, and you don't have to carry it all by yourself. If you feel like sharing, I'm here to listen without any judgment at all. 🌸`,
    ];
    return pickRandom(responses);
  }

  // 5. Small Wins, Joy, Celebrations, Gratitude
  if (
    text.includes('win') ||
    text.includes('happy') ||
    text.includes('great') ||
    text.includes('awesome') ||
    text.includes('proud') ||
    text.includes('yay') ||
    text.includes('celebrate') ||
    text.includes('good news') ||
    text.includes('excited') ||
    text.includes('grateful')
  ) {
    const responses = [
      `Hearing this makes my whole heart smile! 🎉 Every small win is proof of your strength and dedication. What was the best part of it for you? Let's savor this feeling! ✨`,
      `Yes! I am so, so proud of you! ☀️ Celebrating yourself is such an important part of wellness. Hold onto this light and let it warm the rest of your day. 🌟`,
    ];
    return pickRandom(responses);
  }

  // 6. Gentle Perspective / Advice / Confused
  if (
    text.includes('perspective') ||
    text.includes('advice') ||
    text.includes('confused') ||
    text.includes('dont know what to do') ||
    text.includes("don't know what to do") ||
    text.includes('stuck')
  ) {
    const responses = [
      `Here is a gentle reminder:${moodContext} You do not need to have everything figured out right this second. Most clarity comes after we step back and rest, not while we're forcing it. If you were giving advice to someone you love deeply, what would you tell them right now? 🌿`,
      `When we feel stuck, it's usually because we're looking at the whole mountain instead of the next single step.${moodContext} What is one tiny, gentle thing that would make you feel 5% better in the next ten minutes? 🌸`,
    ];
    return pickRandom(responses);
  }

  // 7. Work, Studies, Burnout, Deadlines
  if (
    text.includes('work') ||
    text.includes('boss') ||
    text.includes('job') ||
    text.includes('deadline') ||
    text.includes('exam') ||
    text.includes('study') ||
    text.includes('burnout') ||
    text.includes('busy')
  ) {
    const responses = [
      `Work and responsibilities can feel relentless.${moodContext} Remember that your worth is not measured by your productivity. Give yourself permission to pause, take a water break, and let your mind unwind. 🍃`,
      `Burnout whispers that you have to keep pushing, but your body needs grace.${moodContext} Can you step away from the screen for just 3 minutes and take a few calm breaths? You deserve that care. 🌿`,
    ];
    return pickRandom(responses);
  }

  // 8. Negative self-talk, Guilt, Shame
  if (
    text.includes('failure') ||
    text.includes('hate myself') ||
    text.includes('my fault') ||
    text.includes('stupid') ||
    text.includes('ruined') ||
    text.includes('useless') ||
    text.includes('mess')
  ) {
    const responses = [
      `Please be gentle with yourself.${moodContext} You are human, and humans make mistakes, feel confused, and stumble. None of that takes away your inherent goodness. Let's take a deep breath together — you are worthy of kindness, especially from yourself. 💜`,
      `I want to gently challenge that thought.${moodContext} You are doing the very best you can with what you have today. Treat yourself like someone you deeply care about. You are not a failure. 🌸`,
    ];
    return pickRandom(responses);
  }

  // 9. Greetings, "How are you", "Who are you"
  if (
    text.includes('hi') ||
    text.includes('hello') ||
    text.includes('hey') ||
    text.includes('who are you') ||
    text.includes('how are you') ||
    text.includes('good morning') ||
    text.includes('good afternoon') ||
    text.includes('good evening')
  ) {
    const responses = [
      `Hello my friend! ☀️ I'm Clara, your wellness companion. I'm feeling calm, present, and so glad to be here with you today. How is your heart feeling in this moment? 💜`,
      `Hi there! 🌸 It brings me joy whenever you check in. Whether you want to reflect, do a quick breathing exercise, or simply chat, I'm here for you. What's on your mind? ✨`,
    ];
    return pickRandom(responses);
  }

  // 10. Default empathetic reflection
  const fallbacks = [
    `Thank you for sharing that with me.${moodContext} Every time you put your feelings into words, it helps your mind process them. How does it feel in your body as you talk about this? 🌸`,
    `I'm listening closely.${moodContext} You have a safe space here whenever you need to reflect or let things out. Tell me more about what's been on your mind. 💜`,
    `I'm right here with you.${moodContext} Take a slow, gentle breath. What feels like the most supportive thing for you right now — talking through this, or taking a peaceful moment to unwind? 🌿`,
  ];
  return pickRandom(fallbacks);
}

function pickRandom(arr: string[]): string {
  const index = Math.floor(Math.random() * arr.length);
  return arr[index];
}
