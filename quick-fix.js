#!/usr/bin/env node

// Quick fix for the "create user" test issue
const fs = require('fs');
const path = require('path');

console.log('🔧 Quick Fix: Resolving "create user" test issue...');
console.log('==================================================');

const collectionPath = './collections/API testing.postman_collection.json';

try {
    // Read the collection
    const collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));
    
    // Find the "create user" request
    const createUserItem = collection.item.find(item => 
        item.name.toLowerCase().includes('create user') && 
        item.request.method === 'POST'
    );
    
    if (!createUserItem) {
        console.log('❌ Could not find "create user" POST request');
        process.exit(1);
    }
    
    console.log(`✅ Found request: ${createUserItem.name}`);
    
    // Check current state
    let needsFix = false;
    
    if (!createUserItem.request.body || !createUserItem.request.body.raw) {
        console.log('❌ Issue: Missing request body');
        needsFix = true;
    } else {
        try {
            const bodyData = JSON.parse(createUserItem.request.body.raw);
            if (!bodyData.name || !bodyData.job) {
                console.log('❌ Issue: Request body missing name/job fields');
                needsFix = true;
            }
        } catch (e) {
            console.log('❌ Issue: Invalid JSON in request body');
            needsFix = true;
        }
    }
    
    // Check Content-Type header
    const hasContentType = createUserItem.request.header && 
        createUserItem.request.header.some(h => h.key.toLowerCase() === 'content-type');
    if (!hasContentType) {
        console.log('❌ Issue: Missing Content-Type header');
        needsFix = true;
    }
    
    if (!needsFix) {
        console.log('✅ No issues found - collection is already correct!');
        process.exit(0);
    }
    
    // Create backup
    const backupPath = collectionPath + '.backup';
    fs.copyFileSync(collectionPath, backupPath);
    console.log(`📁 Backup created: ${backupPath}`);
    
    // Apply fixes
    console.log('🔧 Applying fixes...');
    
    // Fix request body
    createUserItem.request.body = {
        mode: "raw",
        raw: "{\r\n    \"name\": \"morpheus\",\r\n    \"job\": \"leader\"\r\n}",
        options: {
            raw: {
                language: "json"
            }
        }
    };
    console.log('✅ Fixed: Added proper request body');
    
    // Ensure headers array exists
    if (!createUserItem.request.header) {
        createUserItem.request.header = [];
    }
    
    // Fix Content-Type header
    const contentTypeIndex = createUserItem.request.header.findIndex(h => 
        h.key.toLowerCase() === 'content-type'
    );
    
    if (contentTypeIndex === -1) {
        createUserItem.request.header.push({
            key: "Content-Type",
            value: "application/json",
            type: "text"
        });
        console.log('✅ Fixed: Added Content-Type header');
    } else {
        createUserItem.request.header[contentTypeIndex].value = "application/json";
        console.log('✅ Fixed: Updated Content-Type header');
    }
    
    // Save the fixed collection
    fs.writeFileSync(collectionPath, JSON.stringify(collection, null, '\t'));
    console.log('✅ Collection saved successfully!');
    
    console.log('\n📋 Summary of changes:');
    console.log('======================');
    console.log('✅ Added proper JSON request body with name and job fields');
    console.log('✅ Added/fixed Content-Type: application/json header');
    console.log('✅ Request should now work correctly and pass all tests');
    
    console.log('\n🚀 You can now run the tests again:');
    console.log('npm test');
    
} catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
}