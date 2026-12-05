/** Converte o texto digitado em um valor numérico, tratando os dígitos como centavos */
export function parseCurrencyInput(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 12)
  return digits ? Number(digits) / 100 : 0
}

export function formatCurrencyInput(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
