const { GoogleAuth } = require('google-auth-library');
const fs = require('fs');
require('dotenv').config();

async function testIndexing() {
    console.log("==========================================");
    console.log("🚀 STARTING INDEXING API INTEGRATION TEST");
    console.log("==========================================\n");

    try {
        console.log("1️⃣ Checking Google Service Account file...");
        const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || 'google-credentials.json';
        if (!fs.existsSync(credPath)) {
            throw new Error(`❌ Credentials file not found at: ${credPath}`);
        }
        console.log(`✅ Found credentials at ${credPath}`);

        console.log("\n2️⃣ Authenticating with Google...");
        const googleAuth = new GoogleAuth({
            keyFilename: credPath,
            scopes: ['https://www.googleapis.com/auth/indexing'],
        });
        
        const client = await googleAuth.getClient();
        const token = await client.getAccessToken();
        console.log(`✅ Authenticated! OAuth2 Token retrieved: ${token.token.substring(0, 15)}...`);

        console.log("\n3️⃣ Sending Test URL to Google Indexing API...");
        const testUrl = 'https://saedabouzame.alshateracademy.com/';
        const endpoint = 'https://indexing.googleapis.com/v3/urlNotifications:publish';
        
        const googleRes = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token.token}`,
            },
            body: JSON.stringify({ url: testUrl, type: 'URL_UPDATED' }),
        });

        const googleData = await googleRes.json();
        
        if (googleRes.ok) {
            console.log(`✅ Google Response [${googleRes.status}]: URL successfully submitted!`);
            console.log("Response Data:", JSON.stringify(googleData, null, 2));
        } else {
            console.log(`❌ Google Response [${googleRes.status}]: FAILED`);
            console.log("Error Details:", JSON.stringify(googleData, null, 2));
            if (googleRes.status === 403) {
                console.log("\n⚠️ NOTE: 403 Forbidden usually means the Service Account Email is NOT added as an 'Owner' in Google Search Console for the domain!");
            }
        }

        console.log("\n4️⃣ Sending Test URL to IndexNow (Bing/Yandex)...");
        const bingEndpoint = 'https://www.bing.com/indexnow';
        const indexNowKey = process.env.INDEXNOW_KEY || 'shateracademy-indexnow-key';
        
        const bingRes = await fetch(bingEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({
                host: 'alshateracademy.com',
                key: indexNowKey,
                keyLocation: `https://alshateracademy.com/${indexNowKey}.txt`,
                urlList: [testUrl],
            }),
        });

        if (bingRes.ok || bingRes.status === 202) {
            console.log(`✅ IndexNow Accepted [${bingRes.status}]: URLs submitted to Bing/Yandex!`);
        } else {
            const bingText = await bingRes.text();
            console.log(`❌ IndexNow Failed [${bingRes.status}]: ${bingText}`);
        }

    } catch (e) {
        console.error("\n❌ FATAL ERROR DURING TESTING:");
        console.error(e.message);
    }
    
    console.log("\n==========================================");
    console.log("🏁 TEST COMPLETE");
    console.log("==========================================");
}

testIndexing();
