# API Testing with Postman & Newman

This project provides automated API testing using Postman collections and Newman with comprehensive reporting capabilities.

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation
```bash
# Install dependencies
npm install

# Or run the install script
npm run install-deps
```

### Running Tests

#### Option 1: Using npm scripts
```bash
# Run tests and generate reports
npm run test

# Run with specific environment
npm run test:with-env
```

#### Option 2: Using shell scripts
```bash
# Linux/Mac
chmod +x run-tests.sh
./run-tests.sh

# Windows
run-tests.bat
```

#### Option 3: Direct Newman commands
```bash
# Basic run
newman run "collections/API testing.postman_collection.json"

# With environment and reports
newman run "collections/API testing.postman_collection.json" \
    --environment "environments/test-environment.json" \
    --reporters htmlextra \
    --reporter-htmlextra-export reports/test-report.html
```

## 📊 Reports Generated

After running tests, you'll find the following reports in the `reports/` directory:

1. **newman-report.html** - Detailed HTML report with Newman's htmlextra reporter
2. **test-summary.html** - Custom summary report with visual dashboard
3. **newman-results.json** - Raw JSON test results
4. **test-data.json** - Processed test data

## 🧪 Test Collection

The collection includes tests for:

- **GET /api/users** - List users with pagination
- **GET /api/users/{id}** - Get specific user details  
- **GET /api/users/23** - Test non-existent user (404)
- **POST /api/users** - Create new user
- **DELETE /api/users/{id}** - Delete user

### Test Assertions

Each request includes comprehensive test assertions:
- Status code validation
- Response structure verification
- Data type checking
- Error handling validation

## 🔧 Configuration

### Environment Variables
- `baseUrl`: API base URL (default: https://reqres.in)
- `defaultUserId`: Default user ID for tests (default: 2)
- `apiKey`: API key for authenticated requests
- `timeout`: Request timeout in milliseconds

### Collection Variables
Variables are defined in the collection for easy maintenance:
- `baseUrl`: {{baseUrl}}
- `defaultUserId`: {{defaultUserId}}

## 📈 Continuous Integration

### GitHub Actions Example
```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm test
      - name: Upload Reports
        uses: actions/upload-artifact@v2
        with:
          name: test-reports
          path: reports/
```

### Jenkins Pipeline Example
```groovy
pipeline {
    agent any
    stages {
        stage('Install') {
            steps {
                sh 'npm install'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        stage('Archive Reports') {
            steps {
                publishHTML([
                    allowMissing: false,
                    alwaysLinkToLastBuild: true,
                    keepAll: true,
                    reportDir: 'reports',
                    reportFiles: 'test-summary.html',
                    reportName: 'API Test Report'
                ])
            }
        }
    }
}
```

## 🛠️ Customization

### Adding New Tests
1. Import the collection into Postman
2. Add new requests with test scripts
3. Export the updated collection
4. Run the test suite

### Custom Reporting
Modify `generate-report.js` to customize:
- Report styling and layout
- Additional metrics calculation
- Integration with external tools
- Custom notification systems

### Environment Management
Create additional environment files for different stages:
- `environments/dev-environment.json`
- `environments/staging-environment.json`
- `environments/prod-environment.json`

## 📋 Available Scripts

- `npm test` - Run tests and generate all reports
- `npm run test:collection` - Run with basic Newman reporter
- `npm run test:with-env` - Run with specific environment
- `npm run report` - Generate custom reports only

## 🔍 Troubleshooting

### Common Issues

1. **Newman not found**
   ```bash
   npm install -g newman
   ```

2. **Permission denied on shell scripts**
   ```bash
   chmod +x run-tests.sh
   ```

3. **Environment variables not loading**
   - Check environment file path
   - Verify JSON syntax
   - Ensure proper variable names

## 📝 License

MIT License - feel free to use and modify as needed.