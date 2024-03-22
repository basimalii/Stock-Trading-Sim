import { MongoClient } from 'mongodb';

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);
var db;

/**
 * Connects to a MongoDB instance and creates specified collections.
 */
export async function connectToDB() {
    try {
        // Connect the client to the server
        await client.connect();
        // Our db name is going to be user-db
        db = client.db('stockMarketSimulatorDB');
        console.log("Successfully connected to MongoDB");

        // Specify the collections you want to ensure exist
        const collectionsToCreate = ['userInfo', 'gameData', 'tradingInfo', 'allStocks'];

        // // Clear all documents from the collections
        // const userInfoCollection = db.collection('userInfo');
        // const gameDataCollection = db.collection('gameData');
        // const tradingInfoCollection = db.collection('tradingInfo');
        
        // await userInfoCollection.deleteMany({});
        // await gameDataCollection.deleteMany({});
        // await tradingInfoCollection.deleteMany({});

        // Create collections
        await createCollections(collectionsToCreate);
    } catch (err) {
        throw err;
    }
}

/**
 * Creates multiple collections if they don't already exist in the database.
 * @param {string[]} collectionNames Array of collection names to create.
 */
async function createCollections(collectionNames) {
    const existingCollections = await db.listCollections().toArray();
    const existingCollectionNames = existingCollections.map(c => c.name);

    for (let name of collectionNames) {
        if (!existingCollectionNames.includes(name)) {
            await db.createCollection(name);
            console.log(`Collection ${name} created`);
        } else {
            console.log(`${name} collection already exists.`);
        }
    }
}

export async function getUserInfoCollection() {
    db = client.db('stockMarketSimulatorDB');
    return db.collection('userInfo');
};

export async function getGameDataCollection() {
    db = client.db('stockMarketSimulatorDB');
    return db.collection('gameData');
};

export async function getTradingInfoCollection() {
    db = client.db('stockMarketSimulatorDB');
    return db.collection('tradingInfo');
};

export async function getAllStocksCollection() {
    db = client.db('stockMarketSimulatorDB');
    return db.collection('allStocks');
};

/**
 * This method just returns the database instance
 * @returns A Database instance
 */
export async function getDb() {
    return db;
}

export async function closeDBConnection() {
    // Clear all documents from the collections
    const tradingInfoCollection = db.collection('tradingInfo');
    await tradingInfoCollection.deleteMany({});

    await client.close();
    return 'Connection closed';
};

export default { connectToDB, getDb, closeDBConnection }