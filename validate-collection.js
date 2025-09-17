const fs = require('fs');
const path = require('path');

// Validation script for Postman collection
function validateCollection() {
    console.log('🔍 Validating Postman Collection...');
    console.log('====================================');

    const collectionPath = './collections/API testing.postman_collection.json';
    
    if (!fs.existsSync(collectionPath)) {
        console.error('❌ Collection file not found:', collectionPath);
        return false;
    }

    try {
        const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));
        let isValid = true;
        let issues = [];

        // Check collection structure
        if (!collection.info || !collection.info.name) {
            issues.push('❌ Collection missing info.name');
            isValid = false;
        }

        if (!collection.item || !Array.isArray(collection.item)) {
            issues.push('❌ Collection missing items array');
            isValid = false;
        }

        // Validate each request
        collection.item.forEach((item, index) => {
            console.log(`\n📋 Validating: ${item.name}`);
            
            // Check request structure
            if (!item.request) {
                issues.push(`❌ ${item.name}: Missing request object`);
                isValid = false;
                return;
            }

            // Check method
            if (!item.request.method) {
                issues.push(`❌ ${item.name}: Missing HTTP method`);
                isValid = false;
            }

            // Check URL
            if (!item.request.url) {
                issues.push(`❌ ${item.name}: Missing URL`);
                isValid = false;
            }

            // Check POST requests have body when expected
            if (item.request.method === 'POST') {
                if (!item.request.body || !item.request.body.raw) {
                    issues.push(`⚠️  ${item.name}: POST request without body data`);
                    console.log('   ⚠️  POST request should have request body');
                } else {
                    console.log('   ✅ POST request has body data');
                }
            }

            // Check Content-Type for POST requests
            if (item.request.method === 'POST') {
                const hasContentType = item.request.header && 
                    item.request.header.some(h => h.key.toLowerCase() === 'content-type');
                if (!hasContentType) {
                    issues.push(`⚠️  ${item.name}: POST request missing Content-Type header`);
                    console.log('   ⚠️  Missing Content-Type header');
                } else {
                    console.log('   ✅ Content-Type header present');
                }
            }

            // Check test scripts
            if (!item.event || !item.event.find(e => e.listen === 'test')) {
                issues.push(`⚠️  ${item.name}: No test script found`);
                console.log('   ⚠️  No test assertions found');
            } else {
                const testEvent = item.event.find(e => e.listen === 'test');
                if (!testEvent.script || !testEvent.script.exec || testEvent.script.exec.length === 0) {
                    issues.push(`⚠️  ${item.name}: Empty test script`);
                    console.log('   ⚠️  Test script is empty');
                } else {
                    console.log('   ✅ Test script present');
                }
            }

            // Validate test assertions syntax
            if (item.event) {
                const testEvent = item.event.find(e => e.listen === 'test');
                if (testEvent && testEvent.script && testEvent.script.exec) {
                    const testCode = testEvent.script.exec.join('\n');
                    
                    // Check for common test patterns
                    if (!testCode.includes('pm.test')) {
                        issues.push(`⚠️  ${item.name}: No pm.test() calls found`);
                        console.log('   ⚠️  No pm.test() assertions found');
                    } else {
                        console.log('   ✅ Test assertions found');
                    }

                    // Check for response validation
                    if (!testCode.includes('pm.response')) {
                        issues.push(`⚠️  ${item.name}: No response validation found`);
                        console.log('   ⚠️  No response validation');
                    } else {
                        console.log('   ✅ Response validation found');
                    }
                }
            }

            console.log(`   Status: ${isValid ? '✅ Valid' : '❌ Issues found'}`);
        });

        // Check variables
        if (collection.variable) {
            console.log('\n🔧 Collection Variables:');
            collection.variable.forEach(variable => {
                console.log(`   ${variable.key}: ${variable.value}`);
            });
        }

        // Summary
        console.log('\n📊 Validation Summary:');
        console.log('======================');
        if (isValid && issues.length === 0) {
            console.log('✅ Collection is valid and ready for testing!');
        } else {
            console.log(`❌ Found ${issues.length} issue(s):`);
            issues.forEach(issue => console.log(`   ${issue}`));
        }

        return isValid && issues.length === 0;

    } catch (error) {
        console.error('❌ Error parsing collection:', error.message);
        return false;
    }
}

// Fix common issues automatically
function autoFixCollection() {
    console.log('\n🔧 Auto-fixing common issues...');
    
    const collectionPath = './collections/API testing.postman_collection.json';
    const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));
    let fixed = false;

    collection.item.forEach(item => {
        // Fix POST requests without body
        if (item.request.method === 'POST' && item.name.toLowerCase().includes('create')) {
            if (!item.request.body || !item.request.body.raw) {
                console.log(`🔧 Adding request body to: ${item.name}`);
                item.request.body = {
                    mode: "raw",
                    raw: JSON.stringify({
                        name: "morpheus",
                        job: "leader"
                    }, null, 2),
                    options: {
                        raw: {
                            language: "json"
                        }
                    }
                };
                fixed = true;
            }

            // Add Content-Type header if missing
            if (!item.request.header) {
                item.request.header = [];
            }
            const hasContentType = item.request.header.some(h => h.key.toLowerCase() === 'content-type');
            if (!hasContentType) {
                console.log(`🔧 Adding Content-Type header to: ${item.name}`);
                item.request.header.push({
                    key: "Content-Type",
                    value: "application/json",
                    type: "text"
                });
                fixed = true;
            }
        }
    });

    if (fixed) {
        // Backup original
        const backupPath = collectionPath + '.backup';
        fs.copyFileSync(collectionPath, backupPath);
        console.log(`📁 Backup created: ${backupPath}`);

        // Save fixed collection
        fs.writeFileSync(collectionPath, JSON.stringify(collection, null, '\t'));
        console.log('✅ Collection fixed and saved!');
    } else {
        console.log('ℹ️  No fixes needed');
    }

    return fixed;
}

// Main execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.includes('--fix')) {
        autoFixCollection();
    }
    
    const isValid = validateCollection();
    process.exit(isValid ? 0 : 1);
}

module.exports = { validateCollection, autoFixCollection };