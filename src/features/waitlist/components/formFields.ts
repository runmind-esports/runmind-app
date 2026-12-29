export function formatWhatsapp(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length === 0) return ''
  if (digits.length <= 2) return `(${digits}`
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function fieldClassName(hasError: boolean): string {
  return `w-full px-4 py-3 rounded-xl border-[1.5px] text-sm text-[#14162E] placeholder:text-[#A8ADBE] outline-none transition-colors focus:border-[#14162E] ${
    hasError ? 'border-red-400 focus:border-red-400' : 'border-[rgba(20,22,46,0.09)]'
  }`
}
