const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8']);
const { MongoClient } = mongoose.mongo;
require('dotenv').config();

async function run() {
    const srvUri = "mongodb+srv://c1297484_db_user:wI6GjY4BHyKHMkYo@cluster0.wbfczhf.mongodb.net/minilinkedin?retryWrites=true&w=majority";
    console.log("Testing with SRV URI:", srvUri);
    const client = new MongoClient(srvUri, {
        serverSelectionTimeoutMS: 5000,
    });

    try {
        await client.connect();
        console.log("SUCCESS: Native driver connected!");
        const databasesList = await client.db().admin().listDatabases();
        console.log("Databases accessible:");
        databasesList.databases.forEach(db => console.log(` - ${db.name}`));
    } catch (e) {
        console.error("FAILURE: Native driver error:");
        console.error(e);
    } finally {
        await client.close();
    }
}

run();
