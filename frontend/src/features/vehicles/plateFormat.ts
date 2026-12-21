/** Aceita a placa Mercosul (ABC1D23) e a antiga (ABC1234). */
const PLATE = /^[A-Z]{3}\d[A-Z\d]\d{2}$/

export const normalizePlate = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)

export const isValidPlate = (value: string) => PLATE.test(value)
