import { formatDate } from './format';
import assert from 'node:assert';

// Test 1: Correct formatting for single-digit day and month
const date1 = new Date(2024, 0, 5); // January 5, 2024
assert.strictEqual(formatDate(date1), '05.01.2024', 'Single-digit day and month should be zero-padded');

// Test 2: Correct formatting for double-digit day and month
const date2 = new Date(2024, 11, 25); // December 25, 2024
assert.strictEqual(formatDate(date2), '25.12.2024', 'Double-digit day and month should format correctly');

// Test 3: Beginning of year date
const date3 = new Date(2024, 0, 1); // January 1, 2024
assert.strictEqual(formatDate(date3), '01.01.2024', 'First day of year should format correctly');

// Test 4: End of year date
const date4 = new Date(2024, 11, 31); // December 31, 2024
assert.strictEqual(formatDate(date4), '31.12.2024', 'Last day of year should format correctly');

// Test 5: Leap year date (February 29)
const date5 = new Date(2024, 1, 29); // February 29, 2024
assert.strictEqual(formatDate(date5), '29.02.2024', 'Leap year date should format correctly');

// Test 6: Date with different year format
const date6 = new Date(2000, 5, 15); // June 15, 2000
assert.strictEqual(formatDate(date6), '15.06.2000', 'Year 2000 date should format correctly');

console.log('All formatDate tests passed!');