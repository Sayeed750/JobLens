const mongoose = require('mongoose');

let connectionPromise;

const getDbOptions = () => {
  const options = {};
  const dbName = process.env.MONGODB_DB_NAME || process.env.MONGODB_DB;
  if (dbName) {
    options.dbName = dbName;
  }
  return options;
};

const connectMongo = async () => {
  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  mongoose.set('strictQuery', true);

  connectionPromise = mongoose
    .connect(uri, {
      ...getDbOptions()
    })
    .then((conn) => {
      return conn;
    })
    .catch((err) => {
      connectionPromise = undefined;
      throw err;
    });

  return connectionPromise;
};

module.exports = {
  connectMongo
};

