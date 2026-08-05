import { auth } from "../config/firebase";
import { onAuthStateChanged } from "firebase/auth";

const API_URL = "http://localhost:5000/api/agency";

function waitForUser() {
  return new Promise((resolve, reject) => {
    if (auth.currentUser) {
      return resolve(auth.currentUser);
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();

      if (user) {
        resolve(user);
      } else {
        reject(new Error("No logged in user"));
      }
    });
  });
}

async function getHeaders() {
  console.log("STEP 1 - Waiting for Firebase user...");

  const user = await waitForUser();

  console.log("Current User:", user);

  const token = await user.getIdToken();

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function getAgencyPackages(state) {
  console.log("STEP 2 - getAgencyPackages called");

  const headers = await getHeaders();

  console.log("STEP 3 - Headers ready");

  const response = await fetch(
    `${API_URL}/packages?state=${encodeURIComponent(state)}`,
    {
      headers,
    }
  );

  console.log("STEP 4 - Response received", response.status);

  const data = await response.json();

  console.log(data.packages);
  console.log(data.packages[0]);
  console.log(data.packages[0].bgImage);

  if (!response.ok) {
    throw new Error(data.message || "Failed");
  }

  return data.packages;
}
export async function getAgencyProfile() {
  const headers = await getHeaders();

  console.log("Calling GET /api/agency/profile");

  const response = await fetch(`${API_URL}/profile`, {
    headers,
  });

  console.log("Profile response status:", response.status);

  const data = await response.json();

  console.log("Profile response:", data);

  if (!response.ok) {
    throw new Error(data.message);
  }

  return data.profile;
}
export async function getPackageCatalog() {
  const headers = await getHeaders();

  const response = await fetch(
    `${API_URL}/package-catalog`,
    {
      headers,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed");
  }

  return data.catalog;
}
export async function saveAgencyPackage() {}

export async function submitAgencyPackage() {}