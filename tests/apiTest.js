import assert from 'assert'
import supertest from 'supertest'
import { dbClean, dbCount, dbClose } from "./apiHack.mjs"
import { v4 as uuidv4 } from 'uuid';

var request = supertest("http://localhost:3000")

after(async () => {  
    await dbClose()
})

const adminId = uuidv4();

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
                "username": adminId,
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
                "adminUsername": adminId,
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
                "gameId": "f10426b8-6eb4-4e7a-92d7-0eda34f8d465",
                "playerUsername": uuidv4(),
                "password": "p1pass"
            })
            .set('Content-Type', 'application/json');

        assert.equal(200, response.status);
    });
});