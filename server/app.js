import { connectToDB, closeDBConnection } from './utils/db.js';
import { buyStock, createAdmin, createGame, endGame, getPlayerTransactions, getPortfolio, registerPlayer, sellStock, writeAllStocksToCollection } from './routes/api.js';

import express, { json, urlencoded } from 'express';
const app = express();
const port = 3000;

app.use(json());// support json encoded bodies
app.use(urlencoded({ extended: true }));//incoming objects are strings or arrays

var server;

async function createServer() {
  try {
    // we will only start our server if our database
    // starts correctly. Therefore, let's wait for
    // mongo to connect
    await connectToDB();

    // routes
    app.post('/updateAllStocks/:date', writeAllStocksToCollection);
    app.post('/createAdmin', createAdmin);
    app.post('/createGame', createGame);
    app.post('/registerPlayer', registerPlayer);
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
