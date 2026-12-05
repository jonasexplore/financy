import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingCart,
  Tag,
  Ticket,
  ToolCase,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'briefcase-business': BriefcaseBusiness,
  'car-front': CarFront,
  'heart-pulse': HeartPulse,
  'piggy-bank': PiggyBank,
  'shopping-cart': ShoppingCart,
  ticket: Ticket,
  'tool-case': ToolCase,
  utensils: Utensils,
  'paw-print': PawPrint,
  house: House,
  gift: Gift,
  dumbbell: Dumbbell,
  'book-open': BookOpen,
  'baggage-claim': BaggageClaim,
  mailbox: Mailbox,
  'receipt-text': ReceiptText,
}

export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS)

export const CATEGORY_ICON_LABELS: Record<string, string> = {
  'briefcase-business': 'Trabalho',
  'car-front': 'Carro',
  'heart-pulse': 'Saúde',
  'piggy-bank': 'Investimento',
  'shopping-cart': 'Compras',
  ticket: 'Lazer',
  'tool-case': 'Ferramentas',
  utensils: 'Alimentação',
  'paw-print': 'Pets',
  house: 'Casa',
  gift: 'Presentes',
  dumbbell: 'Academia',
  'book-open': 'Educação',
  'baggage-claim': 'Viagem',
  mailbox: 'Correspondência',
  'receipt-text': 'Contas',
}

export function getCategoryIcon(icon?: string | null): LucideIcon {
  return (icon && CATEGORY_ICONS[icon]) || Tag
}

interface ColorStyle {
  /** cor sólida (amostra no seletor e ícone) */
  swatch: string
  /** caixa do ícone */
  iconBox: string
  /** tag */
  tag: string
  /** apenas texto/ícone */
  text: string
}

export const CATEGORY_COLORS: Record<string, ColorStyle> = {
  green: { swatch: 'bg-green-base', iconBox: 'bg-green-light text-green-base', tag: 'bg-green-light text-green-dark', text: 'text-green-base' },
  blue: { swatch: 'bg-blue-base', iconBox: 'bg-blue-light text-blue-base', tag: 'bg-blue-light text-blue-dark', text: 'text-blue-base' },
  purple: { swatch: 'bg-purple-base', iconBox: 'bg-purple-light text-purple-base', tag: 'bg-purple-light text-purple-dark', text: 'text-purple-base' },
  pink: { swatch: 'bg-pink-base', iconBox: 'bg-pink-light text-pink-base', tag: 'bg-pink-light text-pink-dark', text: 'text-pink-base' },
  red: { swatch: 'bg-red-base', iconBox: 'bg-red-light text-red-base', tag: 'bg-red-light text-red-dark', text: 'text-red-base' },
  orange: { swatch: 'bg-orange-base', iconBox: 'bg-orange-light text-orange-base', tag: 'bg-orange-light text-orange-dark', text: 'text-orange-base' },
  yellow: { swatch: 'bg-yellow-base', iconBox: 'bg-yellow-light text-yellow-base', tag: 'bg-yellow-light text-yellow-dark', text: 'text-yellow-base' },
}

export const CATEGORY_COLOR_KEYS = Object.keys(CATEGORY_COLORS)

const NEUTRAL: ColorStyle = {
  swatch: 'bg-gray-400',
  iconBox: 'bg-gray-200 text-gray-500',
  tag: 'bg-gray-200 text-gray-600',
  text: 'text-gray-500',
}

export function getCategoryColor(color?: string | null): ColorStyle {
  return (color && CATEGORY_COLORS[color]) || NEUTRAL
}
