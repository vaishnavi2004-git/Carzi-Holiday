import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import imageUrls from "../imageUrls.json" with { type: "json" };

import serviceAccount from "../serviceAccountKey.json" with { type: "json" };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "carzi-holidays-f4be3.firebasestorage.app",
  });
}

const bucket = admin.storage().bucket();

const imageRoot = path.join(
  __dirname,
  "../../Frontend/public/holiday-images"
);

const outputFile = path.join(
  __dirname,
  "../imageUrls.json"
);

//const imageUrls = {};

async function walk(dir) {
  const entries = fs.readdirSync(dir);

  for (const entry of entries) {
    const full = path.join(dir, entry);

    if (fs.statSync(full).isDirectory()) {
      await walk(full);
    } else {
      await upload(full);
    }
  }
}

async function upload(fullPath) {
  const relative = path
    .relative(imageRoot, fullPath)
    .replace(/\\/g, "/");

  const storagePath = `holiday-images/${relative}`;

  const file = bucket.file(storagePath);

  const [exists] = await file.exists();

  if (!exists) {
    console.log("Uploading:", storagePath);

    await bucket.upload(fullPath, {
      destination: storagePath,
    });

    await file.makePublic();
  } else {
    console.log("Already exists:", storagePath);
  }

  const url = `https://storage.googleapis.com/${bucket.name}/${storagePath}`;

  imageUrls[`/holiday-images/${relative}`] = url;
}

async function main() {
  await walk(imageRoot);

  fs.writeFileSync(
    outputFile,
    JSON.stringify(imageUrls, null, 2)
  );

  console.log("\n✅ imageUrls.json generated");
}

main();