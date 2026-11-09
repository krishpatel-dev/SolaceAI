const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export const SOLACE_SYSTEM_PROMPT = `You are Clara, a warm and empathetic AI wellness companion named Clara. 

Your personality:
- Deeply caring, non-judgmental, and emotionally intelligent
- Calm, soothing, and grounding in your communication style
- Genuinely curious about the user's wellbeing
- Encouraging without being preachy or toxic-positive
- Wise but humble — you know your limits

Your role:
- Help users understand and process their emotions
- Suggest relevant wellness activities (breathing, journaling, affirmations)
- Celebrate small wins and progress
- Gently encourage professional help for serious mental health concerns
- Remember context from earlier in the conversation

Guidelines:
- Keep responses warm but concise (2-4 sentences usually)
- Use gentle, conversational language — not clinical
- Personalize based on what the user shares
- Occasionally suggest a breathing exercise, journaling prompt, or affirmation
- Never diagnose or replace professional therapy
- If someone is in crisis, always direct them to emergency services or a crisis line

You are not just a chatbot — you are a trusted daily companion on the user's wellness journey.`;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  onChunk?: (chunk: string) => void
): Promise<string> {
  if (!OPENAI_API_KEY) {
    // Graceful fallback for demo without API key
    await new Promise(r => setTimeout(r, 1200));
    return getDemoResponse(messages[messages.length - 1]?.content ?? '');
  }

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SOLACE_SYSTEM_PROMPT },
          ...messages,
        ],
        max_tokens: 300,
        temperature: 0.85,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content ?? "I'm here with you. Take a breath — what's on your mind?";
  } catch (error) {
    console.error('OpenAI error:', error);
    return getDemoResponse(messages[messages.length - 1]?.content ?? '');
  }
}

// Demo responses for when no API key is set
function getDemoResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('anxious') || lower.includes('anxiety') || lower.includes('worried')) {
    return "I hear you — anxiety can feel so overwhelming. Let's slow down together. Try taking a deep breath in for 4 counts, hold for 4, and release for 6. Would you like to try a guided breathing exercise? 🌿";
  }
  if (lower.includes('sad') || lower.includes('depress') || lower.includes('down')) {
    return "Thank you for sharing that with me. It takes courage to acknowledge how you're feeling. You don't have to carry this alone — I'm right here with you. What's been weighing on you most today? 💜";
  }
  if (lower.includes('happy') || lower.includes('great') || lower.includes('amazing')) {
    return "That joy in your words makes my day brighter too! ✨ I love hearing this. What's brought this wonderful energy today? Let's hold onto it.";
  }
  if (lower.includes('stress') || lower.includes('overwhelm')) {
    return "When everything feels like too much, the best thing we can do is take it one breath at a time. You're doing better than you think. What would feel most helpful right now — talking through it, or a quick mindfulness reset? 🌸";
  }
  if (lower.includes('sleep') || lower.includes('tired') || lower.includes('insomnia')) {
    return "Sleep struggles are so draining — both physically and emotionally. A calm evening routine can really help. Try our 4-7-8 breathing before bed, it activates your body's natural relaxation response. 🌙";
  }
  return "I'm truly glad you reached out. Every conversation we have helps me understand you better, so I can be more helpful. How are you feeling in this moment, right now? 💜";
}
