// Mock utilities for server action testing
export const mockSession = {
  phoneNumber: '+1234567890',
  userId: 'mock-user-id',
  isVentlyAdmin: false,
  hostOrganizations: [],
  currentHostOrganizationId: 'mock-org-id'
};

export const mockEvent = {
  id: 'mock-event-id',
  name: 'Test Event',
  description: 'Test event description',
  eventDate: new Date(),
  startTime: new Date(),
  endTime: new Date(),
  location: {
    address: '123 Test St',
    city: 'Test City',
    state: 'CA',
    zip_code: '12345',
    coordinates: { latitude: 37.7749, longitude: -122.4194 }
  },
  flyerImageId: 'mock-image-id',
  thirdPartyTicketUrl: 'https://example.com/tickets',
  primaryColor: '#FF0000'
};

export const mockUser = {
  firstName: 'John',
  lastName: 'Doe',
  instagram: 'johndoe',
  phoneNumber: '+1234567890'
};

export const mockOrganization = {
  name: 'Test Organization',
  username: 'testorg',
  bio: 'Test organization bio',
  location: {
    address: '123 Org St',
    city: 'Org City',
    state: 'CA',
    zip_code: '12345',
    coordinates: { latitude: 37.7749, longitude: -122.4194 }
  }
};

// Database mocks
export const mockDatabase = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  collection: jest.fn(() => ({
    find: jest.fn(),
    findOne: jest.fn(),
    insertOne: jest.fn(),
    updateOne: jest.fn(),
    deleteOne: jest.fn()
  }))
};

// External API mocks
export const mockTwilio = {
  sendVerificationCode: jest.fn(),
  verifyCode: jest.fn()
};

export const mockAWS = {
  uploadImage: jest.fn(),
  downloadImage: jest.fn()
};

export const mockOpenAI = {
  generateContent: jest.fn()
};