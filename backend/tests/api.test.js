const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

process.env.NODE_ENV = 'test';
process.env.REACT_APP_JWT_SECRET = process.env.REACT_APP_JWT_SECRET || 'test-jwt-secret-key';

const app = require('../index');

const TEST_MONGO_URL = process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017/unityserve_test';

let server;
let baseUrl;

describe('UnityServe Backend API', () => {
    before(async () => {
        await mongoose.connect(TEST_MONGO_URL);
        await mongoose.connection.db.dropDatabase();
        await new Promise((resolve) => {
            server = http.createServer(app);
            server.listen(0, '127.0.0.1', () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.db.dropDatabase();
            await mongoose.disconnect();
        }
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    it('exposes health status and helmet security headers', async () => {
        const res = await fetch(`${baseUrl}/api/health`);
        assert.equal(res.status, 200);
        assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
        const body = await res.json();
        assert.deepEqual(body, { status: 'ok', database: 'connected' });
    });

    it('returns 400 JSON on malformed JSON payload', async () => {
        const res = await fetch(`${baseUrl}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: '{"broken": '
        });
        assert.equal(res.status, 400);
        const body = await res.json();
        assert.equal(body.error, 'Invalid JSON payload');
    });

    it('supports user signup, login, getuser without leaking password hashes', async () => {
        const badSignup = await fetch(`${baseUrl}/api/auth/createuser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: 'password123' })
        });
        assert.equal(badSignup.status, 400);

        const signupRes = await fetch(`${baseUrl}/api/auth/createuser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Alice',
                college: 'NIT',
                email: 'alice@nit.edu',
                password: 'password123'
            })
        });
        assert.equal(signupRes.status, 200);
        const signupJson = await signupRes.json();
        assert.equal(signupJson.success, true);
        assert.equal(signupJson.user.password, undefined);
        assert.ok(signupJson.authtoken);

        const dupRes = await fetch(`${baseUrl}/api/auth/createuser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Alice',
                college: 'NIT',
                email: 'alice@nit.edu',
                password: 'password123'
            })
        });
        assert.equal(dupRes.status, 400);

        const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'alice@nit.edu', password: 'password123' })
        });
        assert.equal(loginRes.status, 200);
        const loginJson = await loginRes.json();
        assert.equal(loginJson.success, true);
        assert.equal(loginJson.user.password, undefined);

        const meRes = await fetch(`${baseUrl}/api/auth/getuser`, {
            method: 'POST',
            headers: { 'auth-token': loginJson.authtoken }
        });
        assert.equal(meRes.status, 200);
        const meJson = await meRes.json();
        assert.equal(meJson.email, 'alice@nit.edu');
        assert.equal(meJson.password, undefined);
    });

    it('supports product CRUD, ownership checks, and safe regex search', async () => {
        const unauthRes = await fetch(`${baseUrl}/api/product/fetchuserproducts`);
        assert.equal(unauthRes.status, 401);

        const ownerSignup = await fetch(`${baseUrl}/api/auth/createuser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Seller',
                college: 'IIT',
                email: 'seller@iit.edu',
                password: 'password123'
            })
        });
        const { authtoken: ownerToken } = await ownerSignup.json();

        const otherSignup = await fetch(`${baseUrl}/api/auth/createuser`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Other',
                college: 'IIT',
                email: 'other@iit.edu',
                password: 'password123'
            })
        });
        const { authtoken: otherToken } = await otherSignup.json();

        const invalidProduct = await fetch(`${baseUrl}/api/product/addproduct`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'auth-token': ownerToken },
            body: JSON.stringify({ Product_Name: 'C++', Description: '', Options: '', Phone: '9876543210', Email: 'seller@iit.edu' })
        });
        assert.equal(invalidProduct.status, 400);

        const createRes = await fetch(`${baseUrl}/api/product/addproduct`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'auth-token': ownerToken },
            body: JSON.stringify({
                Product_Name: 'C++ (Primer)',
                Description: 'Clean textbook',
                base64: '',
                Options: 'SELL',
                Owner_Name: 'Seller',
                College: 'IIT',
                Phone: '9876543210',
                Email: 'seller@iit.edu',
                Instagram: '',
                Address: 'Hostel 2',
                Amount: '300'
            })
        });
        assert.equal(createRes.status, 200);
        const created = await createRes.json();

        const searchSpecial = await fetch(
            `${baseUrl}/api/product/search?product=${encodeURIComponent('C++ (')}`,
            { headers: { 'auth-token': ownerToken } }
        );
        assert.equal(searchSpecial.status, 200);
        const searchList = await searchSpecial.json();
        assert.equal(searchList.length, 1);

        const searchEmpty = await fetch(`${baseUrl}/api/product/search`, {
            headers: { 'auth-token': ownerToken }
        });
        assert.equal(searchEmpty.status, 200);
        assert.deepEqual(await searchEmpty.json(), []);

        const unauthorizedUpdate = await fetch(`${baseUrl}/api/product/updateproduct/${created._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'auth-token': otherToken },
            body: JSON.stringify({ Amount: '100' })
        });
        assert.equal(unauthorizedUpdate.status, 401);

        const badIdRes = await fetch(`${baseUrl}/api/product/updateproduct/invalid-id`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'auth-token': ownerToken },
            body: JSON.stringify({ Amount: '0' })
        });
        assert.equal(badIdRes.status, 400);

        const updateRes = await fetch(`${baseUrl}/api/product/updateproduct/${created._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'auth-token': ownerToken },
            body: JSON.stringify({
                Product_Name: 'C++ Primer 5th Ed',
                Description: 'Updated description',
                Options: 'DONATE',
                Amount: '0',
                status: 'COMPLETED'
            })
        });
        assert.equal(updateRes.status, 200);
        const updatedJson = await updateRes.json();
        assert.equal(updatedJson.product.Product_Name, 'C++ Primer 5th Ed');
        assert.equal(updatedJson.product.Options, 'DONATE');
        assert.equal(updatedJson.product.Amount, '0');
        assert.equal(updatedJson.product.status, 'COMPLETED');

        const filterCompleted = await fetch(`${baseUrl}/api/product/fetchallproducts?category=DONATE&college=IIT&status=COMPLETED&sort=price_asc`);
        assert.equal(filterCompleted.status, 200);
        const filteredList = await filterCompleted.json();
        assert.equal(filteredList.length, 1);
        assert.equal(filteredList[0]._id, created._id);

        const filterAvailable = await fetch(`${baseUrl}/api/product/fetchallproducts?status=AVAILABLE`);
        assert.equal(filterAvailable.status, 200);
        assert.deepEqual(await filterAvailable.json(), []);

        const deleteRes = await fetch(`${baseUrl}/api/product/deleteproduct/${created._id}`, {
            method: 'DELETE',
            headers: { 'auth-token': ownerToken }
        });
        assert.equal(deleteRes.status, 200);

        const missingDelete = await fetch(`${baseUrl}/api/product/deleteproduct/${created._id}`, {
            method: 'DELETE',
            headers: { 'auth-token': ownerToken }
        });
        assert.equal(missingDelete.status, 404);
    });
});
