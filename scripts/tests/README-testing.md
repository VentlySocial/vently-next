# Server Action Testing Framework

This framework provides comprehensive testing capabilities for all server actions in the Vently Next.js application.

## Overview

The testing framework automatically discovers all server action files in the `src/app/**/_actions/` directories and generates:

1. **Analysis Report** - Detailed breakdown of each action file
2. **Test Files** - Individual test files for each action
3. **Mock Data** - Comprehensive mock utilities
4. **Jest Configuration** - Proper test setup
5. **Package.json Updates** - New test scripts and dependencies

## Quick Start

### 1. Run the Analysis Report
```bash
npm run test:actions:report
```

This will show you:
- All discovered action files
- Functions in each file
- Dependencies and complexity
- Database and external API usage

### 2. Generate Test Framework
```bash
npm run test:actions:generate
```

This will create:
- `tests/server-actions/` - Individual test files
- `tests/setup.ts` - Test environment setup
- `jest.config.js` - Jest configuration
- Updated `package.json` with test scripts

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Tests
```bash
npm test
```

## Discovered Action Files

The framework automatically discovers these action files:

### Authentication Actions
- `src/app/(auth)/login/_actions/auth.ts`
  - `SendVerificationCode`
  - `VerifyCode`
  - `CheckUsernameAvailability`
  - `UpdateUser`
  - `CreateOrganization`

### User Actions
- `src/app/_actions/user-actions.ts`
  - `logout`
  - `switchOrg`

### Event Actions
- `src/app/(host)/events/_actions/submit-event.ts`
  - `submitEvent`
- `src/app/(host)/events/_actions/logoff.ts`
  - `logoff`

### Event Management Actions
- `src/app/(host)/events/[id]/_actions/event-actions.ts`
- `src/app/(host)/events/[id]/_actions/ticket-tiers.ts`

### Settings Actions
- `src/app/(consumer)/settings/_actions/profile-actions.ts`
- `src/app/(host)/host/settings/_actions/general-settings-actions.ts`
- `src/app/(host)/host/settings/_actions/team-settings.ts`

### Admin Actions
- `src/app/(admin)/dev/forms/_actions/submit-actions.ts`
- `src/app/(admin)/dev/landings/_actions/landings-actions.ts`
- `src/app/(admin)/dev/users/_actions/dev-users-actions.ts`
- `src/app/(admin)/dev/mongo/_actions/mock-data.ts`
- `src/app/(admin)/dev/events/_actions/dev-events-actions.ts`

## Test Structure

Each generated test file includes:

### Basic Functionality Tests
```typescript
it('should handle basic functionality', async () => {
  // TODO: Implement actual test logic
  expect(true).toBe(true);
});
```

### Error Handling Tests
```typescript
it('should handle error cases', async () => {
  // TODO: Implement error handling tests
  expect(true).toBe(true);
});
```

### Database Operation Tests (if applicable)
```typescript
it('should handle database operations', async () => {
  // TODO: Test database interactions
  expect(true).toBe(true);
});
```

### External API Tests (if applicable)
```typescript
it('should handle external API calls', async () => {
  // TODO: Test external API interactions
  expect(true).toBe(true);
});
```

## Mock Data

The framework provides comprehensive mock data:

### Session Mock
```typescript
export const mockSession = {
  phoneNumber: '+1234567890',
  userId: 'mock-user-id',
  isVentlyAdmin: false,
  hostOrganizations: [],
  currentHostOrganizationId: 'mock-org-id'
};
```

### Event Mock
```typescript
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
```

### Database Mocks
```typescript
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
```

### External API Mocks
```typescript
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
```

## Environment Setup

The test environment is configured with:

```typescript
process.env.NODE_ENV = 'test';
process.env.BYPASS_AUTH = 'true';
process.env.DEBUGENABLED = 'true';
```

## Customization

### Adding New Action Files
The framework automatically discovers new action files in `src/app/**/_actions/` directories. No manual configuration needed.

### Custom Test Logic
Edit the generated test files in `tests/server-actions/` to add your specific test logic.

### Mock Data Extensions
Add new mock data to `tests/server-actions/mocks.ts` as needed.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run test:actions` | Run the main testing script |
| `npm run test:actions:report` | Generate analysis report only |
| `npm run test:actions:generate` | Generate test framework files |
| `npm test` | Run all tests with Jest |

## Troubleshooting

### Common Issues

1. **Missing Dependencies**
   ```bash
   npm install
   ```

2. **TypeScript Errors**
   ```bash
   npm run lint
   ```

3. **Test Environment Issues**
   - Check `tests/setup.ts` configuration
   - Verify environment variables

4. **Mock Data Issues**
   - Update `tests/server-actions/mocks.ts`
   - Ensure mock data matches expected interfaces

## Contributing

When adding new server actions:

1. Place them in the appropriate `_actions` directory
2. Follow the existing naming conventions
3. The testing framework will automatically discover them
4. Run `npm run test:actions:generate` to create tests

## Best Practices

1. **Test Coverage**: Aim for 100% coverage of server actions
2. **Mock External Dependencies**: Always mock external APIs and databases
3. **Error Scenarios**: Test both success and error cases
4. **Performance**: Keep tests fast and focused
5. **Maintainability**: Keep test code clean and well-documented 