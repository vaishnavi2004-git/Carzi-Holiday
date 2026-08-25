import admin from "firebase-admin";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import serviceAccount from "../serviceAccountKey.json" with { type: "json" };
import imageUrls from "../imageUrls.json" with { type: "json" };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: "carzi-holidays-f4be3.firebasestorage.app", // Example: carzi-holidays.appspot.com
  });
}

const db = admin.firestore();


const dataFolder = path.join(__dirname, "../data");

function extractArrivalPoint(itinerary = []) {
  if (!Array.isArray(itinerary) || itinerary.length === 0) {
    return "";
  }

  const firstDay = itinerary[0]?.day?.trim() || "";

  // -------------------------------------------------
  // Pattern 1:
  // Arrival at Kochi
  // Arrival in Kochi
  // Arrival @ Kochi
  // Arrive at Kochi
  // -------------------------------------------------

  const arrivalRegex =
    /(Arrival|Arrive)\s*(?:@|at|in)?\s*([A-Za-z\s]+)/i;

  const arrivalMatch = firstDay.match(arrivalRegex);

  if (arrivalMatch) {

    return cleanCity(arrivalMatch[2]);

  }

  // -------------------------------------------------
  // Remove "Day 01:" etc.
  // -------------------------------------------------

  let line = firstDay
    .replace(/^Day\s*\d+\s*[:\-]?\s*/i, "")
    .trim();

  // -------------------------------------------------
  // Split using common separators
  // -------------------------------------------------

  const separators = [
    "→",
    "–",
    "-",
    " to ",
    " To ",
    "|"
  ];

  for (const sep of separators) {

    if (line.includes(sep)) {

      return cleanCity(line.split(sep)[0]);

    }

  }

  return cleanCity(line);
}

function cleanCity(text) {

  if (!text) return "";

  return text

    .replace(
      /\b(arrival|arrive|pickup|drop|transfer|proceed|drive|towards|tour|visit|check.?in|overnight|hotel)\b/gi,
      ""
    )

    .replace(/[,@]/g, "")

    .trim()

    .split(/\s+/)

    .map(word =>
      word.charAt(0).toUpperCase() +
      word.slice(1).toLowerCase()
    )

    .join(" ");
}
async function uploadState(fileName) {
  const filePath = path.join(dataFolder, fileName);

  const state = JSON.parse(
    fs.readFileSync(filePath, "utf8")
  );

  console.log(`\n📦 Uploading ${state.name}...`);

  const stateRef = db.collection("holidayPackages").doc(state.name);

  // Upload state background image
  await stateRef.set({
    name: state.name,
    keywords: state.keywords || [],
    bgImage: state.bgImage || "",
  });

  // Delete old packages
  const existingPackages =
    await stateRef.collection("packages").get();

  if (!existingPackages.empty) {
    const batch = db.batch();

    existingPackages.forEach((doc) => {
      batch.delete(doc.ref);
    });

    await batch.commit();

    console.log(
      `🗑 Deleted ${existingPackages.size} old package(s)`
    );
  }

  // Upload packages. Package names are normally used as document IDs, but a
  // state can legitimately contain separate itineraries with the same name.
  // Keep each of those documents instead of allowing a later .set() to
  // overwrite the earlier one.
  const packageIdCounts = new Map();
  for (const pkg of state.packages) {
    const baseId = pkg.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const occurrence = (packageIdCounts.get(baseId) || 0) + 1;
    packageIdCounts.set(baseId, occurrence);
    const id = occurrence === 1 ? baseId : `${baseId}-${occurrence}`;

    const packageData = { ...pkg };
    packageData.arrivalPoint = extractArrivalPoint(
      packageData.itinerary
    );
    if (packageData.arrivalPoint) {
      packageData.displayName =
        `From ${packageData.arrivalPoint} • ${packageData.name}`;
    } else {
      packageData.displayName = packageData.name;
    }
// Keep images exactly as they are.
// We will upload/download real images later.

packageData.bgImage = pkg.bgImage || "";

if (packageData.itinerary) {
  packageData.itinerary = pkg.itinerary;
}
console.log(
  "Uploading package:",
  packageData.name
);
await stateRef
  .collection("packages")
  .doc(id)
  .set(packageData);

    console.log(`✔ Uploaded ${pkg.name}`);
  }

  console.log(`✅ ${state.name} uploaded successfully.`);
}

async function uploadAllStates() {
  const requestedFile = process.argv[2];

  // If a filename is provided, upload ONLY that file
  if (requestedFile) {
    const filePath = path.join(dataFolder, requestedFile);

    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${requestedFile}`);
      return;
    }

    await uploadState(requestedFile);

    console.log(`\n🎉 ${requestedFile} uploaded successfully.`);
    return;
  }

  // If no filename is provided, upload ALL state files
  const files = fs
    .readdirSync(dataFolder)
    .filter((file) => file.endsWith(".json"));

  console.log(`Found ${files.length} state file(s).\n`);

  for (const file of files) {
    await uploadState(file);
  }

  console.log("\n🎉 All holiday packages uploaded successfully.");
}

uploadAllStates().catch(console.error);
