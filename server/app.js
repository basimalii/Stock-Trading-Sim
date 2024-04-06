import { connectToDB, closeDBConnection } from './utils/db.js';
import { buyStock, createGame, endGame, getPlayerTransactions, getPortfolio, sellStock, writeAllStocksToCollection, createUser, addPlayerToGame, getCurrentGameSessions } from './routes/api.js';
import express, { json, urlencoded } from 'express';

const app = express();
const port = 3000;

app.use(json());// support json encoded bodies
app.use(urlencoded({ extended: true }));//incoming objects are strings or arrays

var server;

import path from 'path';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// console.log("path:", path.join(dirname(__dirname), 'public'));
app.use(express.static(path.join(dirname(__dirname), 'public')));

async function createServer() {
  try {
    // we will only start our server if our database
    // starts correctly. Therefore, let's wait for
    // mongo to connect
    await connectToDB();
    // routes
    app.post('/updateAllStocks', writeAllStocksToCollection);
    app.post('/createUser', createUser)
    app.post('/createGame', createGame);
    app.get('/getCurrentGameSessions', getCurrentGameSessions);
    app.post('/addPlayerToGame', addPlayerToGame);
    app.post('/buyStock', buyStock);
    app.post('/sellStock', sellStock);
    app.get('/portfolio/:playerUsername', getPortfolio);
    app.get('/getTransactions/:playerUsername', getPlayerTransactions);
    app.post('/endGame', endGame);

    // start the server
    server = app.listen(port, () => {
      console.log('App listening at http://localhost:%d', port);
    });
  } catch (err) {
    console.log(err)
  }
}
createServer();

// I created this callback function to capture
// when for when we kill the server. 
// This will avoid us to create many mongo connections
// and use all our computer resources
process.on('SIGINT', () => {
  console.info('SIGINT signal received.');
  console.log('Closing Mongo Client.');
  server.close(async function () {
    let msg = await closeDBConnection();
    console.log(msg);
  });
});

// const __dirname = path.resolve();