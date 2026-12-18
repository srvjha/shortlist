export const levels = {
  soft: ['Soft', 'A gentle nudge', '🌱'],
  harsh: ['Harsh', 'Brutally honest', '🌶️'],
  funny: ['Funny', 'Stand-up mode', '😂'],
  ultra: ['Ultra Roast', 'Strong language', '🔥'],
} as const
export type Heat = keyof typeof levels
export type Language = 'English' | 'Hinglish'
