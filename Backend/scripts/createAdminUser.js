import admin from "firebase-admin";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import serviceAccount from "../serviceAccountKey.json" with { type: "json" };

const ADMIN_EMAIL = "cabworkpune@gmail.com";

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

const db = admin.firestore();
const auth = admin.auth();

const rl = readline.createInterface({ input, output });

try {
  const password = await rl.question(`Enter a password for ${ADMIN_EMAIL}: `);

  if (!password || password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  let user;
  try {
    user = await auth.getUserByEmail(ADMIN_EMAIL);
    user = await auth.updateUser(user.uid, { password, disabled: false });
    console.log("Existing Firebase Auth user updated.");
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;

    user = await auth.createUser({
      email: ADMIN_EMAIL,
      password,
      emailVerified: true,
      displayName: "Carzi Admin",
      disabled: false,
    });
    console.log("New Firebase Auth admin user created.");
  }

  await auth.setCustomUserClaims(user.uid, {
    admin: true,
    role: "admin",
  });

  await db.collection("users").doc(user.uid).set(
    {
      uid: user.uid,
      email: ADMIN_EMAIL,
      displayName: "Carzi Admin",
      role: "admin",
      type: "admin",
      status: "active",
      emailVerified: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`Admin setup complete for ${ADMIN_EMAIL}.`);
  console.log("Sign out/sign in again in the browser after changing custom claims.");
} finally {
  rl.close();
}
