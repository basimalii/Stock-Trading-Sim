import assert from 'assert';
import supertest from 'supertest';
import { connectToDB, closeDBConnection } from '../server/utils/db.js';
import { getGameDataCollection, getTradingInfoCollection } from '../server/utils/db.js';
import { createUser, createGame, addPlayerToGame, buyStock, sellStock, getPortfolio, getPlayerTransactions, endGame, writeAllStocksToCollection, getCurrentGameSessions } from '../server/routes/api.js';

const request = supertest("http://localhost:3000");

before(async () => {
  await connectToDB();
});

after(async () => {
  await closeDBConnection();
});

describe('API Endpoints', function () {
  let gameId;
  let playerUsername;

  describe('POST /updateAllStocks', function () {
    it('should update all stocks and return 200', async function () {
      const response = await request.post('/updateAllStocks').send({ date: "2024-03-20" });
      assert.equal(response.status, 200);
    });
  });

  describe('POST /createUser', function () {
    it('should create a new user and return 200', async function () {
      const response = await request.post('/createUser').send({ username: "testUser", password: "testPassword", isAdmin: false });
      assert.equal(response.status, 200);
    });
  });

  describe('POST /createGame', function () {
    it('should create a new game and return 200', async function () {
      const response = await request.post('/createGame').send({ startingCash: 1000 });
      assert.equal(response.status, 200);
      let gameDataCollection = await getGameDataCollection();
      let games = await gameDataCollection.findOne();
      gameId = games.gameId;
    });
  });

  describe('GET /getCurrentGameSessions', function () {
    it('should return current game sessions and return 200', async function () {
      const response = await request.get('/getCurrentGameSessions');
      assert.equal(response.status, 200);
    });
  });

  describe('POST /addPlayerToGame', function () {
    it('should add a player to the game and return 200', async function () {
      const response = await request.post('/addPlayerToGame').send({ playerUsername: "testUser", gameId: gameId });
      assert.equal(response.status, 200);
      playerUsername = "testUser";
    });
  });

  describe('POST /buyStock', function () {
    it('should buy stock for a player and return 200', async function () {
      const response = await request.post('/buyStock').send({ username: playerUsername, stockSymbol: "AAPL", quantity: 5 });
      assert.equal(response.status, 200);
    });
  });

  describe('POST /sellStock', function () {
    it('should sell stock for a player and return 200', async function () {
      const response = await request.post('/sellStock').send({ username: playerUsername, stockSymbol: "AAPL", quantity: 2 });
      assert.equal(response.status, 200);
    });
  });

  describe('GET /portfolio/:playerUsername', function () {
    it('should return the player\'s portfolio and return 200', async function () {
      const response = await request.get(`/portfolio/${playerUsername}`);
      assert.equal(response.status, 200);
    });
  });

  describe('GET /getTransactions/:playerUsername', function () {
    it('should return the player\'s transactions and return 200', async function () {
      const response = await request.get(`/getTransactions/${playerUsername}`);
      assert.equal(response.status, 200);
    });
  });


  describe('POST /endGame', function () {
    it('should end the game and return 200', async function () {
      const response = await request.post('/endGame').send({ gameId: gameId });
      assert.equal(response.status, 200);
    });
  });

});

