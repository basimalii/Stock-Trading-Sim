import axios from 'axios';
import { User } from '../models/user.js';
import { Admin } from '../models/admin.js';
import { getDb, getUserInfoCollection, getGameDataCollection, getTradingInfoCollection, getAllStocksCollection } from '../utils/db.js';
import { getBuyingStockPrice, getSellingStockPrice } from '../models/tradingInfo.js';
import { getPlayerTransactions as getTransactions } from '../models/tradingInfo.js';
import { v4 as uuidv4 } from 'uuid';

const get = axios.get;

// let gameId = uuidv4(); // Generate a UUID

// Example query: https://api.polygon.io/v2/aggs/grouped/locale/us/market/stocks/2024-03-19?adjusted=true&apiKey=cV0eP8rZu09t9nVRFGHTBbZgI7RgpAsv
// date parameter must be in the following format, passed as string: "YYYY-MM-DD"
export async function writeAllStocksToCollection(req, res) {
    // console.log("Inside writeAllStocksToCollection");
    const date = req.body.date; // Assuming the date parameter is sent in the request body
    try {
        let url = 'https://api.polygon.io/v2/aggs/grouped/locale/us/market/stocks/';
        let apiKey = 'cV0eP8rZu09t9nVRFGHTBbZgI7RgpAsv';
        let apiRes = await get(url + date + "?adjusted=true" + "&apiKey=" + apiKey);
        let allStocks = await getAllStocksCollection();

        // Check if the collection is not empty before deleting
        let count = await allStocks.countDocuments({});
        if (count > 0) {
            await allStocks.deleteMany({});
            console.log(`Deleted ${count} documents from 'allStocks' collection.`);
        }

        // Insert the new data
        await allStocks.insertMany(apiRes.data.results);

        res.status(200).send("Successfully retrieved all the stocks and added them to the 'allStocks' collection.");
        let newCount = await allStocks.countDocuments({});
        console.log(`Added ${newCount} documents to the 'allStocks' collection.`);
    } catch (error) {
        console.error(error);
        res.status(404).send("Failed to update all stocks collection");
    }
}

export async function createUser(req, res) {
    const { username, password, isAdmin } = req.body;

    try {
        let collection = await getUserInfoCollection();
        let isExistingPlayer = await collection.findOne({ 'username': username, 'password': password });
        if (!isExistingPlayer) {
            let player = new User(username, password, isAdmin);
            await player.registerUser();
            res.status(200).send('Player created successfully');
        } else {
            res.status(200).send('Player exists, sucessfully logged in');
        }
    } catch (error) {
        console.error(error);
        res.status(500).send('Username already in use. Please try a different username.');
    }
}

export async function createGame(req, res) {
    const startingCash = parseInt(req.body.startingCash);
    try {
        let gameId = uuidv4(); // Generate a UUID
        await Admin.createGame(gameId, startingCash);
        res.status(200).send('Game created successfully');
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
}

export async function getCurrentGameSessions(req, res){
    try {
        const games = await Admin.getCurrentGameSessions();
        res.status(200).json(games);
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
}

// Add a player to an existing game
export async function addPlayerToGame(req, res) {
    const { playerUsername, gameId } = req.body;
    try {
        await User.registerPlayer(gameId, playerUsername);
        res.status(200).send('Player registered successfully');
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).send('Player already registered');
        } else {
            throw error;
        }
    }
} 

// Get player's portfolio
export async function getPortfolio(req, res) {
    try {
        const { playerUsername } = req.params;
        await Admin.getPortfolioValue(playerUsername); // updates and returns the player's portfolio value
        const tradingInfoCollection = await getTradingInfoCollection();
        const portfolio = await tradingInfoCollection.findOne({ username: playerUsername });
        if (!portfolio) {
            return res.status(404).send('Portfolio not found');
        }
        res.status(200).json(portfolio);
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal Server Error');
    }
}

export async function buyStock(req, res) {
    const { username, stockSymbol, quantity } = req.body;
    try {
        const playerCollection = await getTradingInfoCollection()
        let player = await playerCollection.findOne({ 'username': username });
        const price = await getBuyingStockPrice(stockSymbol);
        if (!player) {
            return res.status(404).send(`Could not find any user with the username: "${username}".`);
        }
        else {
            const stocks = player.stocks;
            const transactionHistory = player.transactionHistory;
            const stockToBuy = stocks.find(obj => obj.symbol === stockSymbol);
            if (price * quantity > player.currentBalance) {
                return res.status(404).send(`Insufficient funds to buy ${quantity} ${stockSymbol} stock(s).`);
            } else {
                var newBalance = player.currentBalance - (price * quantity);
                const transaction = { transactionType: "bought", symbol: stockSymbol, quantity: quantity, price: price, date: new Date() };
                if (stockToBuy) {
                    transactionHistory.push(transaction);
                    stockToBuy.quantity = stockToBuy.quantity + quantity;
                }
                else {
                    const newStock = { symbol: stockSymbol, quantity: quantity };
                    stocks.push(newStock);
                    transactionHistory.push(transaction);
                }
            }
            const updateResult = await playerCollection.updateOne(
                { username: username },
                { $set: { currentBalance: newBalance, stocks: stocks, transactionHistory: transactionHistory } }
            );

            if (updateResult.modifiedCount === 1) {
                res.status(200).send(`${quantity} "${stockSymbol}" stock(s) bought successfully.`);
            } else {
                res.status(500).send("Error updating 'tradingInfo' collection.");
            }
        }
    } catch (error) {
        res.status(500).json({ message: "Error buying stock", error: error.message });
    }
};

export async function sellStock(req, res) {
    const { username, stockSymbol, quantity } = req.body;
    try {
        const playerCollection = await getTradingInfoCollection()
        let player = await playerCollection.findOne({ 'username': username });
        const price = await getSellingStockPrice(stockSymbol);
        if (!player) {
            return res.status(404).send(`Could not find any user with the username: "${username}".`);
        }
        else {
            const stocks = player.stocks;
            const transactionHistory = player.transactionHistory;
            const stockToSell = stocks.find(obj => obj.symbol === stockSymbol);
            if (!stockToSell || stockToSell.quantity < quantity) {
                return res.status(404).send("Not enough stocks to sell.");
            } else {
                const transaction = { transactionType: "sold", symbol: stockSymbol, quantity: quantity, price: price, date: new Date() };
                var newBalance = player.currentBalance + (price * quantity);
                stockToSell.quantity = stockToSell.quantity - quantity;
                transactionHistory.push(transaction);
            }
            const updateResult = await playerCollection.updateOne(
                { username: username },
                { $set: { currentBalance: newBalance, stocks: stocks, transactionHistory: transactionHistory } }
            );

            if (updateResult.modifiedCount === 1) {
                res.status(200).send(`${quantity} "${stockSymbol}" stock(s) sold successfully.`);
            } else {
                res.status(500).send("Error updating user document.");
            }
        }
    } catch (error) {
        res.status(500).json({ message: "Error selling stock", error: error.message });
    }
};

// export async function getPlayerTransactions(req, res) {
//     try {
//         // console.log("req params: ", req.params);
//         const { playerUsername } = req.params;
//         let tradingInfoCollection = await getTradingInfoCollection();
//         const player = await tradingInfoCollection.findOne({ username: playerUsername });
//         if (!player) {
//             res.status(404).send('Player not found');
//             return;
//         }
//         const transactions = await getTransactions(playerUsername);
//         // console.log("transactions:", transactions);
//         res.status(200).json(transactions);
//     } catch (err) {
//         console.error(err);
//         res.status(500).send('Internal Server Error');
//     }
// }

export async function getPlayerTransactions(req, res) {
    try {
        const { playerUsername } = req.params;
        let tradingInfoCollection = await getTradingInfoCollection();
        const player = await tradingInfoCollection.findOne({ username: playerUsername });
        if (!player) {
            res.status(404).send('Player not found');
            return;
        }
        res.status(200).json(player.transactionHistory);
    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
}

export async function endGame(req, res) {
    try {
        const { gameId } = req.body;
        const result = await Admin.endGame(gameId);
        res.status(200).send(result);
    } catch (error) {
        console.error(error);
        res.status(500).send("Failed to end the game");
    }
}
