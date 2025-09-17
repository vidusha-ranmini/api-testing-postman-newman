const newman = require('newman');
const fs = require('fs');
const path = require('path');

// Configuration
const config = {
    collection: './collections/API testing.postman_collection.json',
    environment: './environments/test-environment.json', // Optional
    reporters: ['cli', 'htmlextra', 'json'],
    reporterOptions: {
        htmlextra: {
            export: './reports/test-report.html',
            template: './templates/htmlreqres',
            logs: true,
            testPaging: true,
            browserTitle: "API Testing Report",
            title: "API Testing Collection Report",
            titleSize: 4,
            omitHeaders: false,
            skipHeaders: "User-Agent",
            omitRequestBodies: false,
            omitResponseBodies: false,
            hideRequestBody: [],
            hideResponseBody: [],
            showOnlyFails: false,
            noSyntaxHighlighting: false,
            showEnvironmentData: true,
            skipEnvironmentVars: [],
            showGlobalData: true,
            skipGlobalVars: [],
            skipSensitiveData: true,
            showMarkdownLinks: true,
            showFolderDescription: true,
            timezone: "Asia/Kolkata"
        },
        json: {
            export: './reports/test-results.json'
        }
    }
};

// Ensure reports directory exists
const reportsDir = path.join(__dirname, 'reports');
if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
}

// Run Newman with the collection
newman.run({
    collection: config.collection,
    environment: config.environment,
    reporters: config.reporters,
    reporter: config.reporterOptions,
    iterationCount: 1,
    delayRequest: 0,
    timeout: 30000,
    timeoutRequest: 30000,
    timeoutScript: 30000,
    bail: false,
    suppressExitCode: false,
    globalVar: [],
    envVar: []
}, function (err, summary) {
    if (err) {
        console.error('Collection run encountered an error:', err);
        process.exit(1);
    }
    
    if (!summary || !summary.run) {
        console.error('❌ Invalid summary object received from Newman');
        process.exit(1);
    }
    
    console.log('\n📊 Test Execution Summary:');
    console.log('========================');
    console.log(`Total Requests: ${summary.run.stats.requests ? summary.run.stats.requests.total : 0}`);
    console.log(`Passed: ${summary.run.stats.requests ? (summary.run.stats.requests.total - summary.run.stats.requests.failed) : 0}`);
    console.log(`Failed: ${summary.run.stats.requests ? summary.run.stats.requests.failed : 0}`);
    console.log(`Total Assertions: ${summary.run.stats.assertions ? summary.run.stats.assertions.total : 0}`);
    console.log(`Assertion Failures: ${summary.run.stats.assertions ? summary.run.stats.assertions.failed : 0}`);
    console.log(`Average Response Time: ${summary.run.timings ? summary.run.timings.responseAverage : 0}ms`);
    console.log(`Total Test Duration: ${summary.run.timings ? (summary.run.timings.completed - summary.run.timings.started) : 0}ms`);
    
    // Generate custom summary report
    generateCustomReport(summary);
    
    console.log('\n📄 Reports Generated:');
    console.log('====================');
    console.log(`📋 HTML Report: ${path.resolve('./reports/test-report.html')}`);
    console.log(`📊 JSON Report: ${path.resolve('./reports/test-results.json')}`);
    console.log(`📈 Summary Report: ${path.resolve('./reports/test-summary.html')}`);
    
    if (summary.run.stats.assertions && summary.run.stats.assertions.failed > 0) {
        console.log('\n❌ Some tests failed. Check the reports for details.');
        process.exit(1);
    } else {
        console.log('\n✅ All tests passed successfully!');
    }
});

function generateCustomReport(summary) {
    // Add safety checks for summary object
    if (!summary || !summary.run || !summary.run.stats) {
        console.error('❌ Invalid summary object received');
        return;
    }

    const reportData = {
        timestamp: new Date().toISOString(),
        collection: summary.collection && summary.collection.info && summary.collection.info.name 
            ? summary.collection.info.name 
            : 'Unknown Collection',
        totalRequests: summary.run.stats.requests ? summary.run.stats.requests.total : 0,
        passedRequests: summary.run.stats.requests 
            ? (summary.run.stats.requests.total - summary.run.stats.requests.failed) 
            : 0,
        failedRequests: summary.run.stats.requests ? summary.run.stats.requests.failed : 0,
        totalAssertions: summary.run.stats.assertions ? summary.run.stats.assertions.total : 0,
        failedAssertions: summary.run.stats.assertions ? summary.run.stats.assertions.failed : 0,
        averageResponseTime: summary.run.timings ? summary.run.timings.responseAverage : 0,
        totalDuration: summary.run.timings 
            ? (summary.run.timings.completed - summary.run.timings.started) 
            : 0,
        executions: []
    };

    // Process each execution with safety checks
    if (summary.run.executions && Array.isArray(summary.run.executions)) {
        summary.run.executions.forEach((execution, index) => {
            const item = execution.item;
            const response = execution.response;
            const assertions = execution.assertions || [];
            
            const executionData = {
                name: item ? item.name : `Request ${index + 1}`,
                method: execution.request ? execution.request.method : 'UNKNOWN',
                url: execution.request && execution.request.url ? execution.request.url.toString() : 'No URL',
                status: response ? response.code : 'No Response',
                responseTime: response ? response.responseTime : 0,
                size: response ? response.responseSize : 0,
                passed: assertions.filter(a => !a.error).length,
                failed: assertions.filter(a => a.error).length,
                assertions: assertions.map(assertion => ({
                    assertion: assertion.assertion || 'Unknown assertion',
                    passed: !assertion.error,
                    error: assertion.error ? assertion.error.message : null
                }))
            };
            
            reportData.executions.push(executionData);
        });
    }

    // Generate HTML summary report
    try {
        const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Test Summary Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
        .header h1 { font-size: 2.5em; margin-bottom: 10px; }
        .header p { font-size: 1.1em; opacity: 0.9; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px; background: #f8f9fa; }
        .stat-card { background: white; padding: 20px; border-radius: 8px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat-card h3 { color: #495057; margin-bottom: 10px; }
        .stat-card .number { font-size: 2em; font-weight: bold; margin-bottom: 5px; }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .info { color: #17a2b8; }
        .results { padding: 30px; }
        .test-item { border: 1px solid #dee2e6; border-radius: 8px; margin-bottom: 15px; overflow: hidden; }
        .test-header { background: #f8f9fa; padding: 15px; display: flex; justify-content: space-between; align-items: center; }
        .test-name { font-weight: bold; color: #495057; }
        .test-status { padding: 5px 10px; border-radius: 15px; color: white; font-size: 0.9em; }
        .status-pass { background: #28a745; }
        .status-fail { background: #dc3545; }
        .test-details { padding: 15px; background: white; }
        .assertion-list { margin-top: 10px; }
        .assertion { padding: 8px 12px; margin: 5px 0; border-radius: 4px; font-size: 0.9em; }
        .assertion-pass { background: #d4edda; color: #155724; border-left: 4px solid #28a745; }
        .assertion-fail { background: #f8d7da; color: #721c24; border-left: 4px solid #dc3545; }
        .footer { background: #343a40; color: white; padding: 20px; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 API Test Summary</h1>
            <p>${reportData.collection}</p>
            <p>Generated on ${new Date(reportData.timestamp).toLocaleString()}</p>
        </div>
        
        <div class="stats">
            <div class="stat-card">
                <h3>Total Requests</h3>
                <div class="number info">${reportData.totalRequests}</div>
            </div>
            <div class="stat-card">
                <h3>Passed</h3>
                <div class="number passed">${reportData.passedRequests}</div>
            </div>
            <div class="stat-card">
                <h3>Failed</h3>
                <div class="number failed">${reportData.failedRequests}</div>
            </div>
            <div class="stat-card">
                <h3>Avg Response Time</h3>
                <div class="number info">${reportData.averageResponseTime}ms</div>
            </div>
        </div>
        
        <div class="results">
            <h2 style="margin-bottom: 20px; color: #495057;">📋 Test Results</h2>
            ${reportData.executions.map(execution => `
                <div class="test-item">
                    <div class="test-header">
                        <div class="test-name">${execution.name}</div>
                        <div class="test-status ${execution.failed > 0 ? 'status-fail' : 'status-pass'}">
                            ${execution.failed > 0 ? '❌ FAIL' : '✅ PASS'}
                        </div>
                    </div>
                    <div class="test-details">
                        <p><strong>Method:</strong> ${execution.method}</p>
                        <p><strong>Status:</strong> ${execution.status}</p>
                        <p><strong>Response Time:</strong> ${execution.responseTime}ms</p>
                        <p><strong>Assertions:</strong> ${execution.passed} passed, ${execution.failed} failed</p>
                        
                        ${execution.assertions.length > 0 ? `
                            <div class="assertion-list">
                                ${execution.assertions.map(assertion => `
                                    <div class="assertion ${assertion.passed ? 'assertion-pass' : 'assertion-fail'}">
                                        ${assertion.passed ? '✅' : '❌'} ${assertion.assertion}
                                        ${assertion.error ? `<br><small>${assertion.error}</small>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="footer">
            <p>Generated by Newman API Testing Framework</p>
        </div>
    </div>
</body>
</html>`;

    fs.writeFileSync('./reports/test-summary.html', htmlTemplate);
    fs.writeFileSync('./reports/test-data.json', JSON.stringify(reportData, null, 2));
    
    } catch (error) {
        console.error('❌ Error generating custom report:', error.message);
        // Create a basic fallback report
        const fallbackData = {
            error: 'Report generation failed',
            message: error.message,
            timestamp: new Date().toISOString()
        };
        fs.writeFileSync('./reports/test-data.json', JSON.stringify(fallbackData, null, 2));
    }
}