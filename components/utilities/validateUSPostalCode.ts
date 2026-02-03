// utils/validateUSPostalCode.ts
export const validateUSPostalCode = (postalCode: string): boolean => {
  const usPostalCodeRegex = /^(\d{5}(-\d{4})?|[A-Z]\d[A-Z] \d[A-Z]\d)$/i
  return usPostalCodeRegex.test(postalCode)
}
