const http = require('http');

const performRequest = (path) => {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:3000${path}`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    reject(e);
                }
            });
        }).on('error', reject);
    });
};

async function testEndpoints() {
    try {
        console.log('Testing /api/spatial/nearest...');
        // Empire State Building approx coordinates
        const nearestRes = await performRequest('/api/spatial/nearest?lat=40.748441&lng=-73.985664&limit=3');
        console.log('Nearest status:', nearestRes.statusCode);
        console.log('Nearest count:', nearestRes.data.count);
        if(nearestRes.data.count > 0) {
            console.log('Nearest top result:', nearestRes.data.results[0].name);
        }

        console.log('\nTesting /api/spatial/range...');
        // Bounding box around Manhattan
        const rangeRes = await performRequest('/api/spatial/range?minLng=-74.05&minLat=40.68&maxLng=-73.95&maxLat=40.80');
        console.log('Range status:', rangeRes.statusCode);
        console.log('Range count:', rangeRes.data.count);

        console.log('\nTesting /api/spatial/rebuild...');
        const rebuildReq = new Promise((resolve, reject) => {
            const req = http.request({
                hostname: 'localhost',
                port: 3000,
                path: '/api/spatial/rebuild',
                method: 'POST'
            }, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    resolve({ statusCode: res.statusCode, data: JSON.parse(data) });
                });
            });
            req.on('error', reject);
            req.end();
        });
        
        const rebuildRes = await rebuildReq;
        console.log('Rebuild status:', rebuildRes.statusCode);
        console.log('Rebuild message:', rebuildRes.data.message);

        console.log('\nAll tests completed.');
    } catch (err) {
        console.error('Test failed:', err);
    }
}

testEndpoints();
