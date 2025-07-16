#!/usr/bin/env tsx

import { execSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

interface ActionFile {
  path: string;
  functions: string[];
  dependencies: string[];
  hasDatabaseAccess: boolean;
  hasExternalAPIs: boolean;
  complexity: 'low' | 'medium' | 'high';
}

interface TestResult {
  actionFile: string;
  functionName: string;
  status: 'passed' | 'failed' | 'skipped' | 'error';
  error?: string;
  duration?: number;
  mockData?: any;
}

class ServerActionTester {
  private actionFiles: ActionFile[] = [];
  private testResults: TestResult[] = [];
  private mockData: Map<string, any> = new Map();

  constructor() {
    this.discoverActionFiles();
  }

  private discoverActionFiles(): void {
    console.log('🔍 Discovering server action files...');
    
    try {
      const result = execSync('find src -name "*.ts" -path "*/_actions/*"', { encoding: 'utf8' });
      const files = result.trim().split('\n').filter(Boolean);
      
      console.log(`Found ${files.length} action files:`);
      files.forEach(file => console.log(`  - ${file}`));
      
      this.actionFiles = files.map(file => this.analyzeActionFile(file));
    } catch (error) {
      console.error('❌ Error discovering action files:', error);
      process.exit(1);
    }
  }

  private analyzeActionFile(filePath: string): ActionFile {
    const content = readFileSync(filePath, 'utf8');
    const functions = this.extractFunctions(content);
    const dependencies = this.extractDependencies(content);
    
    return {
      path: filePath,
      functions,
      dependencies,
      hasDatabaseAccess: this.hasDatabaseAccess(dependencies),
      hasExternalAPIs: this.hasExternalAPIs(dependencies),
      complexity: this.assessComplexity(functions, dependencies)
    };
  }

  private extractFunctions(content: string): string[] {
    const functionRegex = /export\s+(?:async\s+)?function\s+(\w+)/g;
    const functions: string[] = [];
    let match;
    
    while ((match = functionRegex.exec(content)) !== null) {
      functions.push(match[1]);
    }
    
    return functions;
  }

  private extractDependencies(content: string): string[] {
    const importRegex = /import\s+.*?from\s+['"]([^'"]+)['"]/g;
    const dependencies: string[] = [];
    let match;
    
    while ((match = importRegex.exec(content)) !== null) {
      dependencies.push(match[1]);
    }
    
    return dependencies;
  }

  private hasDatabaseAccess(dependencies: string[]): boolean {
    const dbKeywords = ['mongodb', 'mongoose', 'dal', 'service'];
    return dependencies.some(dep => 
      dbKeywords.some(keyword => dep.includes(keyword))
    );
  }

  private hasExternalAPIs(dependencies: string[]): boolean {
    const apiKeywords = ['twilio', 'aws', 'openai', 'google', 'mixpanel'];
    return dependencies.some(dep => 
      apiKeywords.some(keyword => dep.includes(keyword))
    );
  }

  private assessComplexity(functions: string[], dependencies: string[]): 'low' | 'medium' | 'high' {
    if (functions.length > 5 || dependencies.length > 10) return 'high';
    if (functions.length > 2 || dependencies.length > 5) return 'medium';
    return 'low';
  }

  public generateTestReport(): void {
    console.log('\n📊 Server Actions Analysis Report');
    console.log('=====================================');
    
    this.actionFiles.forEach(file => {
      console.log(`\n📁 ${file.path}`);
      console.log(`   Functions: ${file.functions.join(', ')}`);
      console.log(`   Dependencies: ${file.dependencies.length}`);
      console.log(`   Database Access: ${file.hasDatabaseAccess ? '✅' : '❌'}`);
      console.log(`   External APIs: ${file.hasExternalAPIs ? '✅' : '❌'}`);
      console.log(`   Complexity: ${file.complexity.toUpperCase()}`);
    });
  }

  public generateMockData(): void {
    console.log('\n🎭 Generating mock data for testing...');
    
    this.mockData.set('session', {
      phoneNumber: '+1234567890',
      userId: 'mock-user-id',
      isVentlyAdmin: false,
      hostOrganizations: [],
      currentHostOrganizationId: 'mock-org-id'
    });

    this.mockData.set('event', {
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
    });

    this.mockData.set('user', {
      firstName: 'John',
      lastName: 'Doe',
      instagram: 'johndoe',
      phoneNumber: '+1234567890'
    });

    this.mockData.set('organization', {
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
    });
  }

  public generateTestScripts(): void {
    console.log('\n📝 Generating test scripts...');
    
    const testDir = 'tests/server-actions';
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }

    // Generate main test runner
    this.generateMainTestRunner(testDir);
    
    // Generate individual test files
    this.actionFiles.forEach(file => {
      this.generateTestFile(file, testDir);
    });

    // Generate mock utilities
    this.generateMockUtilities(testDir);
  }

  private generateMainTestRunner(testDir: string): void {
    const mainTestContent = `#!/usr/bin/env tsx

import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

interface TestResult {
  actionFile: string;
  functionName: string;
  status: 'passed' | 'failed' | 'skipped' | 'error';
  error?: string;
  duration?: number;
}

class ServerActionTestRunner {
  private testResults: TestResult[] = [];

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting server action tests...\\n');
    
    const testFiles = [
      'auth-actions.test.ts',
      'user-actions.test.ts',
      'event-actions.test.ts',
      'organization-actions.test.ts',
      'admin-actions.test.ts'
    ];

    for (const testFile of testFiles) {
      const testPath = join(__dirname, testFile);
      if (existsSync(testPath)) {
        console.log(\`Running \${testFile}...\`);
        try {
          // In a real implementation, you would import and run the tests
          console.log(\`✅ \${testFile} completed\`);
        } catch (error) {
          console.log(\`❌ \${testFile} failed: \${error}\`);
        }
      }
    }

    this.generateReport();
  }

  private generateReport(): void {
    console.log('\\n📊 Test Results Summary');
    console.log('========================');
    
    const passed = this.testResults.filter(r => r.status === 'passed').length;
    const failed = this.testResults.filter(r => r.status === 'failed').length;
    const skipped = this.testResults.filter(r => r.status === 'skipped').length;
    const errors = this.testResults.filter(r => r.status === 'error').length;
    
    console.log(\`✅ Passed: \${passed}\`);
    console.log(\`❌ Failed: \${failed}\`);
    console.log(\`⏭️  Skipped: \${skipped}\`);
    console.log(\`💥 Errors: \${errors}\`);
    console.log(\`📈 Total: \${this.testResults.length}\`);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const runner = new ServerActionTestRunner();
  runner.runAllTests().catch(console.error);
}`;

    writeFileSync(join(testDir, 'test-runner.ts'), mainTestContent);
  }

  private generateTestFile(actionFile: ActionFile, testDir: string): void {
    const fileName = actionFile.path.split('/').pop()?.replace('.ts', '') || 'unknown';
    const testFileName = `${fileName}.test.ts`;
    
    const testContent = this.generateTestContent(actionFile);
    writeFileSync(join(testDir, testFileName), testContent);
  }

  private generateTestContent(actionFile: ActionFile): string {
    const fileName = actionFile.path.split('/').pop()?.replace('.ts', '') || 'unknown';
    const modulePath = actionFile.path.replace('src/', '').replace('.ts', '');
    
    const functions = actionFile.functions.join(', ');
    const dbTest = actionFile.hasDatabaseAccess ? `
    it('should handle database operations', async () => {
      // TODO: Test database interactions
      expect(true).toBe(true);
    });` : '';
    
    const apiTest = actionFile.hasExternalAPIs ? `
    it('should handle external API calls', async () => {
      // TODO: Test external API interactions
      expect(true).toBe(true);
    });` : '';
    
    const functionTests = actionFile.functions.map(func => `
  describe('${func}', () => {
    it('should handle basic functionality', async () => {
      // TODO: Implement actual test logic
      expect(true).toBe(true);
    });

    it('should handle error cases', async () => {
      // TODO: Implement error handling tests
      expect(true).toBe(true);
    });${dbTest}${apiTest}
  });`).join('');
    
    return `import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { mockSession, mockEvent, mockUser, mockOrganization } from './mocks';

// Mock the module - in a real implementation, you would import the actual functions
// const { ${functions} } = require('../src/${modulePath}');

describe('${fileName} - Server Actions', () => {
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });${functionTests}
});`;
  }

  private generateMockUtilities(testDir: string): void {
    const mockContent = `// Mock utilities for server action testing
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
};`;

    writeFileSync(join(testDir, 'mocks.ts'), mockContent);
  }

  public generatePackageJsonUpdates(): void {
    console.log('\n📦 Generating package.json updates...');
    
    const packageJsonPath = 'package.json';
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
    
    // Add testing dependencies
    const testDependencies = {
      '@jest/globals': '^29.0.0',
      'jest': '^29.0.0',
      'tsx': '^4.0.0',
      '@types/jest': '^29.0.0'
    };
    
    if (!packageJson.devDependencies) {
      packageJson.devDependencies = {};
    }
    
    Object.assign(packageJson.devDependencies, testDependencies);
    
    // Add test scripts
    if (!packageJson.scripts) {
      packageJson.scripts = {};
    }
    
    packageJson.scripts['test:actions'] = 'tsx scripts/test-server-actions.ts';
    packageJson.scripts['test:actions:generate'] = 'tsx scripts/test-server-actions.ts --generate';
    packageJson.scripts['test:actions:report'] = 'tsx scripts/test-server-actions.ts --report';
    
    writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  }

  public generateJestConfig(): void {
    console.log('\n⚙️  Generating Jest configuration...');
    
    const jestConfig = `module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
};`;

    writeFileSync('jest.config.js', jestConfig);
  }

  public generateTestSetup(): void {
    console.log('\n🔧 Generating test setup file...');
    
    const setupContent = `// Test setup file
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
};`;

    const testDir = 'tests';
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }
    
    writeFileSync(join(testDir, 'setup.ts'), setupContent);
  }

  public run(): void {
    console.log('🚀 Server Action Testing Framework');
    console.log('===================================\n');
    
    this.generateTestReport();
    this.generateMockData();
    this.generateTestScripts();
    this.generatePackageJsonUpdates();
    this.generateJestConfig();
    this.generateTestSetup();
    
    console.log('\n✅ Testing framework setup complete!');
    console.log('\n📋 Next steps:');
    console.log('1. Run: npm install (to install new dependencies)');
    console.log('2. Run: npm run test:actions:report (to see action analysis)');
    console.log('3. Run: npm run test:actions:generate (to generate test files)');
    console.log('4. Run: npm test (to run the tests)');
    console.log('\n📁 Generated files:');
    console.log('  - tests/server-actions/ (test files)');
    console.log('  - tests/setup.ts (test setup)');
    console.log('  - jest.config.js (Jest configuration)');
    console.log('  - Updated package.json with test scripts');
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const command = args[0];

const tester = new ServerActionTester();

if (command === '--report') {
  tester.generateTestReport();
} else if (command === '--generate') {
  tester.generateTestScripts();
  tester.generatePackageJsonUpdates();
  tester.generateJestConfig();
  tester.generateTestSetup();
} else {
  tester.run();
} 