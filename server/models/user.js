import { getUserInfoCollection, getGameDataCollection, getTradingInfoCollection } from "../utils/db.js";

export class User {
    constructor(username, password, isAdmin = false) {
        this.username = username;
        this.password = password;
        this.isAdmin = isAdmin;
    }

    async isAdmin() {
        return this.isAdmin;
    }

    async registerUser() {
        try {
            // Validate the username
            let usernameValidation = await User.validateUsername(this.username);
            if (usernameValidation) {
                throw new Error(usernameValidation);
            }

            let collection = await getUserInfoCollection()
            await collection.insertOne({
                "username": this.username,
                "password": this.password,
                "isAdmin": this.isAdmin
            });
            if (this.isAdmin) {
                console.log(`Admin with the username "${this.username}" was Registered successfully`);
            } else {
                console.log(`User with the username "${this.username}" was registered successfully`);
            }
        } catch (err) {
            throw err;
        }
    }

    static async registerPlayer(gameId, playerUsername) {
        // Check if the user exists
        let userInfoCollection = await getUserInfoCollection();
        let isExistingUser = await userInfoCollection.findOne({ "username": playerUsername });
        if (!isExistingUser) {
            throw new Error('User not found in the "userInfo" collection');
        }

        let gameDataCollection = await getGameDataCollection();
        let game = await gameDataCollection.findOne({ gameId });
        if (!game) {
            throw new Error('Game not found');
        }

        const startingCash = game.startingCash;

        game.players.push(playerUsername);
        await gameDataCollection.updateOne({ gameId }, { $set: { "players": game.players } });

        console.log(`Player with the username "${playerUsername}" was registered successfully`);

        let tradingInfoCollection = await getTradingInfoCollection();
        await tradingInfoCollection.insertOne({
            "username": playerUsername,
            "startingCash": startingCash,
            "currentBalance": startingCash,
            "portfolioValue": startingCash,
            "stocks": [],
            "transactionHistory": []
        });
    }

    static async validateUsername(username) {
        // Check if the username is at least 3 characters long
        if (username.length < 3) {
            return 'Username must be at least 3 characters long';
        }

        // // Check if the username contains only alphanumeric characters
        // if (!/^[a-zA-Z0-9]+$/.test(username)) {
        //     return 'Username must contain only letters and numbers';
        // }

        // Check if the username is not already in use
        let collection = await getUserInfoCollection();
        let existingUser = await collection.findOne({ "username": username });
        if (existingUser) {
            throw new Error('Username is already in use');
        }
        // Username is valid
        return null;
    }

    static async authenticateUser(username, password) {
        let collection = await getUserInfoCollection();
        let user = await collection.findOne({ "username": username, "password": password });
        return user !== null;
    }

    static async updatePassword(username, previousPassword, newPassword) {
        let collection = await getUserInfoCollection();
        let obj = await collection.findOne({ 'username': username });
        if (obj && previousPassword === obj.password) {
            let newPass = { $set: { "password": newPassword } };
            let new_obj = await collection.updateOne({ "username": username }, newPass)
            if (new_obj.modifiedCount > 0) {
                return 'Password updated successfully.';
            } else {
                return 'Password update failed.'
            }
        }
        return 'Invalid credentials.';
    }
}