import {
  collection,
  getDocs,
  getDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../config/firebase";

/*
  Get a state document
*/
export const getHolidayStates = async () => {
  const snap = await getDocs(collection(db, "holidayPackages"));

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

export const getPackagesByState = async (state) => {
  const snap = await getDocs(
    collection(db, "holidayPackages", state, "packages")
  );

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};


export const getState = async (stateName) => {

  const stateDoc = await getDoc(
    doc(db, "holidayPackages", stateName)
  );

  if (!stateDoc.exists()) return null;

  return stateDoc.data();
};

/*
    Get all packages from all states
*/

export const getAllHolidayPackages = async () => {
  const states = await getHolidayStates();

  const result = [];

  for (const state of states) {
    const packages = await getPackagesByState(state.name);

    packages.forEach((pkg) => {
      result.push({
        ...pkg,
        state: state.name,
        bgImage: state.bgImage,
      });
    });
  }

  return result;
};
export const subscribeToState = (
  stateName,
  onData,
  onError
) => {
  if (!stateName) {
    return () => {};
  }

  const stateRef = doc(
    db,
    "holidayPackages",
    stateName
  );

  const packagesRef = collection(
    db,
    "holidayPackages",
    stateName,
    "packages"
  );

  let stateData = null;

  // Listen to state document
  const unsubscribeState = onSnapshot(
    stateRef,
    (stateSnapshot) => {
      stateData = stateSnapshot.exists()
        ? {
            id: stateSnapshot.id,
            ...stateSnapshot.data(),
          }
        : null;

      // Package listener will also call onData.
      // This handles state-level changes such as bgImage.
    },
    (error) => {
      console.error(
        "Realtime state listener failed:",
        error
      );

      if (onError) {
        onError(error);
      }
    }
  );

  // Listen to ALL packages inside the selected state
  const unsubscribePackages = onSnapshot(
    packagesRef,
    (snapshot) => {
      const packages = snapshot.docs.map(
        (packageDoc) => ({
          id: packageDoc.id,
          ...packageDoc.data(),
        })
      );

      onData({
        state: stateData,
        packages,
      });
    },
    (error) => {
      console.error(
        "Realtime package listener failed:",
        error
      );

      if (onError) {
        onError(error);
      }
    }
  );

  return () => {
    unsubscribeState();
    unsubscribePackages();
  };
};