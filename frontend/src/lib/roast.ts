export const levels = {
  soft: ['Soft', 'A gentle nudge', '🌱'],
  funny: ['Funny', 'Stand-up mode', '😂'],
  ultra: ['Ultra Roast', 'Strong language', '🔥'],
} as const
export type Heat = keyof typeof levels
export type Language = 'English' | 'Hinglish'
