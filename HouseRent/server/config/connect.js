import mongoose from "mongoose";

// Treat every filter value as data, so an object such as {"$ne": null}
// sent by a client cannot turn into a MongoDB operator.
mongoose.set("sanitizeFilter", true);

export async function connectDatabase(uri) {
  if (!uri) throw new Error("MONGO_URI is not set");
  // Atlas connection strings often have no database name after the host.
  const hasName = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10_000, ...(hasName ? {} : { dbName: "houserent" }) });
  return mongoose.connection;
}
