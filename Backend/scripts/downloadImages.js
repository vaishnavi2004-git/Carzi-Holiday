import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

import { processPackage } from "./downloader.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

console.log("ENV PATH:", path.resolve(__dirname, "../.env"));
console.log("API KEY:", process.env.PEXELS_API_KEY);
const DATA_FOLDER = path.join(__dirname, "../data");

async function processState(filePath) {

    const state = JSON.parse(
        fs.readFileSync(filePath, "utf8")
    );

    console.log(
        `\n==============================`
    );
    console.log(`STATE : ${state.name}`);
    console.log(
        `==============================`
    );

    for (const pkg of state.packages) {

        await processPackage(
            state.name,
            pkg
        );

    }

    fs.writeFileSync(
        filePath,
        JSON.stringify(state, null, 2)
    );

    console.log(
        `✔ Updated ${state.name}.json`
    );

}

async function run() {

    const files = fs
        .readdirSync(DATA_FOLDER)
        .filter(file => file.endsWith(".json"));

    console.log(
        `Found ${files.length} state file(s).\n`
    );

    for (const file of files) {

        await processState(
            path.join(DATA_FOLDER, file)
        );

    }

    console.log("\n🎉 ALL STATES COMPLETED");

}

run().catch(console.error);