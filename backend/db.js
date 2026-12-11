const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const MONGO_URI = process.env.REACT_APP_MONGO_URL;

const connectToMongo = async (uri = MONGO_URI) => {
    if (!uri) {
        console.error('Missing REACT_APP_MONGO_URL environment variable');
        return;
    }
    try {
        await mongoose.connect(uri);
        console.log("Connect to DataBase");
    } catch (error) {
        console.log('Error while connecting with the database ', error.message);
    }
};

module.exports = connectToMongo;
