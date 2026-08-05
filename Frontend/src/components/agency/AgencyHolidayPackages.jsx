import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AgencyHolidayPackageCard from "../AgencyHolidayPackageCard";
import ItineraryModal from "../ItineraryModal";
import { getAgencyProfile } from "../../services/agencyAuthService";
import {
  getAgencyPackages,
  saveAgencyPackage,
  submitAgencyPackage,
} from "../../services/agencyPackageService";
import AgencyPackageCard from "./package/AgencyPackageCard";
import AgencyRouteList from "./package/AgencyRouteList";


export default function AgencyHolidayPackages() {
  const [packages, setPackages] = useState([]);
  const [bgImage, setBgImage] = useState("");
  const [loading, setLoading] = useState(true);
  const { state } = useParams();
  const [modalPkg, setModalPkg] = useState(null);
  const [showAllModalDays, setShowAllModalDays] = useState(false);
  const [agency, setAgency] = useState(null);

  useEffect(() => {
  async function loadPackages() {
    try {
      const profile = await getAgencyProfile();
      setAgency(profile);

      const backendPackages = await getAgencyPackages(state);

      const packagesWithState = backendPackages.map(pkg => ({
        ...pkg,
        state,
      }));

      setPackages(packagesWithState);

      if (packagesWithState.length > 0) {
        setBgImage(packagesWithState[0].bgImage);
      }

      if (allPackages.length > 0) {
        setBgImage(allPackages[0].bgImage || "");
      }

      setPackages(allPackages);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  loadPackages();
}, []);

console.log("Packages state:", packages);
  

  if (loading) {
    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          "linear-gradient(160deg,#fff7ed 0%,#ffedd5 40%,#fef3c7 70%,#fff7ed 100%)",
      }}
    >
      {/* Hero */}
      <div
        className="w-full bg-cover bg-center relative"
        style={{
          height: "180px",
          backgroundImage: `url(${bgImage})`,
        }}
      >
        <div className="absolute inset-0 bg-black/35" />

        <div className="absolute bottom-4 left-6">
          <span className="text-white text-lg font-bold">
            {(agency?.operatingStates || [agency?.state]).join(" • ")}
          </span>

          <p className="text-white/80 text-sm">
            Agency Package Management
          </p>
        </div>
      </div>

      <div className="px-6 py-6 space-y-8">

      <AgencyRouteList packages={packages} />

        </div>

        <ItineraryModal
        open={!!modalPkg}
        onClose={() => setModalPkg(null)}
        pkg={modalPkg}
        showAll={showAllModalDays}
        setShowAll={setShowAllModalDays}
        />
    </div>
  );
}