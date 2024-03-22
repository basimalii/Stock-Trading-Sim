import { getTradingInfoCollection } from '../utils/db.js';
import { getAllStocksCollection } from '../utils/db.js';

export async function getPlayerStocks(playerUsername){
    let tradingInfoCollection = await getTradingInfoCollection();
    return await tradingInfoCollection.findOne({ playerUsername }, { "stocks": 1 });
}

export async function addStock(playerUsername, stock, transaction){
    let tradingInfoCollection = await getTradingInfoCollection();
    await tradingInfoCollection.updateOne({ playerUsername }, { $push: { "stocks": stock, "transactionHistory":transaction } });
}

export async function getPlayerTransactions(playerUsername){
    let tradingInfoCollection = await getTradingInfoCollection();
    const history = await tradingInfoCollection.findOne({ username: playerUsername }, { "transactionHistory": 1 });
    return history.transactionHistory;
}

export async function getBuyingStockPrice(stockSymbol){
    let collection = await getAllStocksCollection();
    let result = await collection.findOne({"T": stockSymbol}, {"l": 1});
    if(result && result.l){
        return result.l;
    } else {
        throw new Error(`Price not found for stock symbol: ${stockSymbol}`);
    }
}

export async function getSellingStockPrice(stockSymbol){
    let collection = await getAllStocksCollection();
    let result = await collection.findOne({"T": stockSymbol}, {"h": 1});
    if(result && result.h){
        return result.h;
    } else {
        throw new Error(`Price not found for stock symbol: ${stockSymbol}`);
    }
}

// export async function addTransaction(playerUsername, transaction){
//     let tradingInfoCollection = await getTradingInfoCollection();
//     await tradingInfoCollection.updateOne({ playerUsername }, { $push: { "transactionHistory": transaction } });
//     // {symbol: stockSymbol, quantity: quantity, price: price, type: "sold", date: new Date()}
// }

// { "username": "username",
// "startingCash": startingCash,
// "currentBalance": currentBalance,
// "portfolioValue": startingCash,
// "stocks": [{"symbol": symbol, "quantity": quantity}],
// "transactionHistory": [{}] 
// }