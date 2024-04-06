import { User } from './user.js';
import { getGameDataCollection, getTradingInfoCollection } from '../utils/db.js';
import { Collection } from 'mongodb';
import { getSellingStockPrice } from './tradingInfo.js';

export class Admin extends User {
    constructor(username, password, isAdmin = true) {
        super(username, password, isAdmin);
    }

    static async createGame(gameId, startingCash) {
        // Validate the starting cash value
        if (typeof startingCash !== 'number' || startingCash < 0 || !Number.isInteger(startingCash)) {
            throw new Error('Starting cash must be a non-negative integer.');
        }

        let gameDataCollection = await getGameDataCollection();
        let startTime = new Date();
        await gameDataCollection.insertOne({
            "isGameRunning": true,
            "gameId": gameId,
            "startTime": startTime,
            "startingCash": startingCash,
            "players": [],
            "winner": null
        });

        console.log(`Game with the game ID '${gameId}' was created successfully!\n Game started at ${startTime}.`);
    }

    static async getPortfolioValue(username) {
        let collection = await getTradingInfoCollection();
        let player = await collection.findOne({ 'username': username });
        let portfolioValue = 0;

        for (let stock of player.stocks) {
            let stockSymbol = stock.symbol;
            let quantity = stock.quantity;
            let stockPrice = await getSellingStockPrice(stockSymbol);
            let totalStocksValue = stockPrice * quantity;
            portfolioValue += totalStocksValue;
        }

        if(player.currentBalance > portfolioValue){
            portfolioValue = player.currentBalance;
        }

        await collection.updateOne({ 'username': username }, { $set: { 'portfolioValue': portfolioValue } });
        return portfolioValue;
    }

    static async getCurrentGameSessions() {
        let gameDataCollection = await getGameDataCollection();
        let games = await gameDataCollection.find({ 'isGameRunning': true }).toArray();
        return games;
    }

    static async endGame(gameId) {
        let highestPortfolioValue = 0;
        let userWithHighestPortfolioValue;
        let collection = await getTradingInfoCollection();
        let docs = await collection.find({}, { projection: { 'username': 1 } }).toArray();
        for (const doc of docs) {
            let username = doc.username;
            let portfolioValue = await Admin.getPortfolioValue(username);
            if (portfolioValue > highestPortfolioValue) {
                highestPortfolioValue = portfolioValue;
                userWithHighestPortfolioValue = username;
            }
        }
        let gameDataCollection = await getGameDataCollection(); // Ensure you await the result if getGameDataCollection is asynchronous
        console.log(gameId);
        await gameDataCollection.updateOne({'gameId': gameId}, { $set: { 'isGameRunning': false }});
        await gameDataCollection.updateOne({ 'username': userWithHighestPortfolioValue }, { $set: { 'winner': userWithHighestPortfolioValue, 'isGameRunning': false } });
        return (`Game ended! ${userWithHighestPortfolioValue} wins! ${userWithHighestPortfolioValue} had a portfolio worth of $${highestPortfolioValue.toFixed(2)}!
        \nGame ended at ${new Date()}`);
    }    
}
