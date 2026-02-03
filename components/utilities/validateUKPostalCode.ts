// utils/validateUKPostalCode.ts
export const validateUKPostalCode = (postalCode: string): boolean => {
  const ukPostalCodeRegex = /^[A-Z]{1,2}\d{1,2}[A-Z]?\s?\d[A-Z]{2}$/i
  return ukPostalCodeRegex.test(postalCode)
}
