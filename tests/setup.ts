// Test setup file
import { jest } from '@jest/globals';

// Global test setup
beforeAll(() => {
  // Set up test environment
  process.env.NODE_ENV = 'test';
  process.env.BYPASS_AUTH = 'true';
  process.env.DEBUGENABLED = 'true';
});

// Global test teardown
afterAll(() => {
  // Clean up test environment
});

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};