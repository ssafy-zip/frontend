export function useValidation() {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phoneRegex = /^(01[016789]|02|0[3-9][0-9])\d{7,8}$/

  const isValidEmail = (email) => emailRegex.test(email)
  const isValidPhone = (phone) => phoneRegex.test(phone)

  return { isValidEmail, isValidPhone }
}
