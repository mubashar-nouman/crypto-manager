/**
 * Utility functions for precise decimal arithmetic
 * Prevents floating-point precision errors
 */

/**
 * Rounds a number to a specified number of decimal places
 */
export function roundToDecimals(value: number, decimals: number = 2): number {
  // Handle edge cases
  if (!isFinite(value) || isNaN(value)) return 0
  if (value === 0) return 0
  
  // Use a more precise rounding method
  const factor = Math.pow(10, decimals)
  return Math.round((value + Number.EPSILON) * factor) / factor
}

/**
 * Adds two numbers with precise decimal handling
 */
export function addDecimals(a: number, b: number): number {
  return roundToDecimals(a + b, 2)
}

/**
 * Subtracts two numbers with precise decimal handling
 */
export function subtractDecimals(a: number, b: number): number {
  return roundToDecimals(a - b, 2)
}

/**
 * Multiplies two numbers with precise decimal handling
 */
export function multiplyDecimals(a: number, b: number): number {
  return roundToDecimals(a * b, 8) // More precision for crypto calculations
}

/**
 * Divides two numbers with precise decimal handling
 */
export function divideDecimals(a: number, b: number): number {
  if (b === 0) return 0
  return roundToDecimals(a / b, 8) // More precision for crypto calculations
}

/**
 * Formats a number for display with proper decimal places
 */
export function formatCurrency(value: number, decimals: number = 2): string {
  return value.toFixed(decimals)
}

/**
 * Parses a string to number with proper decimal handling
 */
export function parseDecimal(value: string): number {
  if (!value || value.trim() === '') return 0
  
  // Remove any non-numeric characters except decimal point and minus
  const cleanValue = value.replace(/[^0-9.-]/g, '')
  const parsed = parseFloat(cleanValue)
  
  if (isNaN(parsed) || !isFinite(parsed)) return 0
  
  return roundToDecimals(parsed, 2)
}

/**
 * Cleans and normalizes a number to ensure it's properly rounded
 * Useful for cleaning existing data from the database
 */
export function cleanDecimal(value: number | string, decimals: number = 2): number {
  if (typeof value === 'string') {
    return parseDecimal(value)
  }
  
  if (typeof value !== 'number' || isNaN(value) || !isFinite(value)) {
    return 0
  }
  
  return roundToDecimals(value, decimals)
}
