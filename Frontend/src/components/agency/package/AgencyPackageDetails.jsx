import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  getAgencyProfile,
} from "../../../services/agencyAuthService";

import {
  getAgencyPackages,
  saveAgencyPackage,
  submitAgencyPackage,
} from "../../../services/agencyPackageService";

import AgencyPackageCard from "./AgencyPackageCard";

export default function AgencyPackageDetails() {

  const { state, packageId } = useParams();

  const [agency, setAgency] = useState(null);
  const [pkg, setPkg] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    async function load() {

      const profile = await getAgencyProfile();

      setAgency(profile);
      const packages = await getAgencyPackages(state);

      const selected = packages.find(
        (p) => p.id === packageId
      );

      setPkg(selected);

      setLoading(false);

    }

    load();

  }, [packageId]);

  const changeVehicleName = (vehicleIndex, value) => {

    const updated = { ...pkg };

    updated.agencyData.vehicleRates[vehicleIndex].vehicle = value;

    setPkg(updated);

  };

  const changeVehicleRate = (vehicleIndex, value) => {

    const updated = { ...pkg };

    updated.agencyData.vehicleRates[vehicleIndex].price =
      Number(value);

    setPkg(updated);

  };

  const addVehicle = () => {

    const updated = { ...pkg };

    updated.agencyData.vehicleRates.push({

      vehicle: "",

      price: 0,

    });

    setPkg(updated);

  };

  const deleteVehicle = (vehicleIndex) => {

    const updated = { ...pkg };

    updated.agencyData.vehicleRates.splice(
      vehicleIndex,
      1
    );

    setPkg(updated);

  };

  const toggleOperating = () => {

    const updated = { ...pkg };

    updated.agencyData.operatingStatus =
      !updated.agencyData.operatingStatus;

    setPkg(updated);

  };

  const savePackage = async () => {

    await saveAgencyPackage({

      agencyId: agency.uid,

      agencyName: agency.agencyName,

      packageId: pkg.id,

      packageName: pkg.name,

      state,

      duration: pkg.duration,

      bgImage: pkg.bgImage,

      itinerary: pkg.itinerary,

      kmLimit: pkg.kmLimit,

      vehicleRates: pkg.agencyData.vehicleRates,

      operatingStatus: pkg.agencyData.operatingStatus,

      approvalStatus: pkg.agencyData.approvalStatus,

    });

    alert("Saved");

  };

  const submitPackage = async () => {

    await submitAgencyPackage(

      agency.uid,

      pkg.id

    );

    alert("Submitted");

  };

  if (loading)
    return <div className="p-10">Loading...</div>;

  return (

    <AgencyPackageCard

      pkg={pkg}

      changeVehicleName={(p, i, v) =>
        changeVehicleName(i, v)
      }

      changeVehicleRate={(p, i, v) =>
        changeVehicleRate(i, v)
      }

      addVehicle={() => addVehicle()}

      deleteVehicle={(p, i) =>
        deleteVehicle(i)
      }

      toggleOperating={() => toggleOperating()}

      savePackage={() => savePackage()}

      submitPackage={() => submitPackage()}

      packageIndex={0}

    />

  );

}