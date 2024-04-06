import assert from 'assert'
import supertest from 'supertest'
import { dbClean, dbCount, dbClose } from "./apiHack.mjs"
import { v4 as uuidv4 } from 'uuid';

var request = supertest("http://localhost:3000")

after(async () => {  
    await dbClose()
})

// const adminId = uuidv4();
// const playerId = uuidv4();
// const gameId = uuidv4();

describe('POST /updateAllStocks', function() {
    var tests = [{ name: 'attempt1', args: ["2024-03-20"], expected: 200}];

    tests.forEach(function(test){
        it(`POST /updateAllStocks ${test.name}`, async function() {
            
            let response = await request.post('/updateAllStocks/2024-03-20')
                                        .send()
                                        .set('Content-Type', 'application/json');   

            assert.equal(test.expected, response.status)
        });
    });
})

describe('POST /createAdmin', function() {
    it('should return 200 when creating admin', async function() {
        let response = await request.post('/createAdmin')
            .send({
                "username": "admin",
                "password": "adminpass"
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});

describe('POST /createGame', function() {
    it('should return 200 when creating a game', async function() {
        let response = await request.post('/createGame')
            .send({
                "adminUsername": "admin",
                "password": "adminpass",
                "startingCash": 1000
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});

describe('POST /registerPlayer', function() {
    it('should return 200 when registering a player', async function() {
        let response = await request.post('/registerPlayer')
            .send({
                "playerUsername": "player1",
                "password": "p1pass"
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});

describe('POST /buyStock', function() {
    it('should return 200 when buying stock', async function() {
        let response = await request.post('/buyStock')
            .send({
                "username": "player1",
                "stockSymbol": "A",
                "quantity": 2
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});

describe('POST /sellStock', function() {
    it('should return 200 when selling stock', async function() {
        let response = await request.post('/sellStock')
            .send({
                "username": "player1",
                "stockSymbol": "A",
                "quantity": 2
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});

describe('GET /portfolio/:playerUsername', function() {
    it('should return 200 when getting player portfolio', async function() {
        let response = await request.get('/portfolio/player1');

        assert.equal(200, response.status);
    });
});

describe('GET /getTransactions/:playerUsername', function() {
    it('should return 200 when getting player transactions', async function() {
        let response = await request.get('/getTransactions/player1');

        assert.equal(200, response.status);
    });
});

describe('POST /endGame', function() {
    it('should return 200 when ending the game', async function() {
        let response = await request.post('/endGame');

        assert.equal(200, response.status);
    });
});

