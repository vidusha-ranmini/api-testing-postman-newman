@echo off
REM API Testing with Newman - Report Generation Script (Windows)
REM This script runs the Postman collection and generates comprehensive reports

echo 🚀 Starting API Test Execution...
echo ==================================

REM Create directories if they don't exist
if not exist reports mkdir reports
if not exist environments mkdir environments

REM Check if Newman is installed
newman --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Newman is not installed. Installing dependencies...
    npm install
)

REM Run the collection with multiple reporters
echo 📋 Running Postman collection...
newman run "collections/API testing.postman_collection.json" ^
    --environment "environments/test-environment.json" ^
    --reporters cli,htmlextra,json ^
    --reporter-htmlextra-export "reports/newman-report.html" ^
    --reporter-htmlextra-template "dashboard" ^
    --reporter-htmlextra-showOnlyFails false ^
    --reporter-htmlextra-testPaging true ^
    --reporter-htmlextra-browserTitle "API Testing Report" ^
    --reporter-htmlextra-title "ReqRes API Test Results" ^
    --reporter-json-export "reports/newman-results.json" ^
    --timeout-request 30000 ^
    --delay-request 1000 ^
    --bail false

REM Generate custom report
echo 📊 Generating custom summary report...
node generate-report.js

echo ✅ Test execution completed!
echo 📄 Reports available in the 'reports' directory
pause