import { useEffect, useState } from "react";
import { getAllHolidayPackages } from "../utils/holidayPackages";
import { getAgencyProfile } from "../services/agencyAuthService";
import {
  getAgencyPackage,
  saveAgencyPackage,
  submitAgencyPackage,
} from "../utils/agencyPackages";

export default function AgentHolidayPackages() {
  const [agency, setAgency] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    try {
      const profile = await getAgencyProfile();
      setAgency(profile);

      const holidayPackages = await getAllHolidayPackages();

      const finalPackages = [];

      for (const pkg of holidayPackages) {
        const agencyPkg = await getAgencyPackage(
          profile.uid,
          pkg.id
        );

        if (agencyPkg) {
          finalPackages.push({
            ...pkg,
            agencyData: agencyPkg,
          });
        } else {
          finalPackages.push({
            ...pkg,
            agencyData: {
              operatingStatus: false,
              approvalStatus: "NOT_SUBMITTED",
              vehicleRates: pkg.rates,
            },
          });
        }
      }

      setPackages(finalPackages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleOperating = (index) => {
    const updated = [...packages];

    updated[index].agencyData.operatingStatus =
      !updated[index].agencyData.operatingStatus;

    setPackages(updated);
  };

  const changeVehicleName = (
    packageIndex,
    vehicleIndex,
    value
  ) => {
    const updated = [...packages];

    updated[packageIndex].agencyData.vehicleRates[
      vehicleIndex
    ].vehicle = value;

    setPackages(updated);
  };

  const changeVehicleRate = (
    packageIndex,
    vehicleIndex,
    value
  ) => {
    const updated = [...packages];

    updated[packageIndex].agencyData.vehicleRates[
      vehicleIndex
    ].price = Number(value);

    setPackages(updated);
  };

  const savePackage = async (pkg) => {
    await saveAgencyPackage({
      agencyId: agency.uid,
      agencyName: agency.agencyName,

      packageId: pkg.id,
      packageName: pkg.name,

      state: pkg.state,

      duration: pkg.duration,

      bgImage: pkg.bgImage,

      itinerary: pkg.itinerary,

      kmLimit: pkg.kmLimit,

      vehicleRates: pkg.agencyData.vehicleRates,

      operatingStatus:
        pkg.agencyData.operatingStatus,

      approvalStatus:
        pkg.agencyData.approvalStatus,
    });

    alert("Saved");
  };

  const submitPackage = async (pkg) => {
    await submitAgencyPackage(
      agency.uid,
      pkg.id
    );

    alert("Submitted To Admin");

    loadPackages();
  };

  if (loading)
    return (
      <div style={{ padding: 30 }}>
        Loading...
      </div>
    );

  return (
    <div
      style={{
        padding: 30,
        background: "#f5f5f5",
        minHeight: "100vh",
      }}
    >
      <h1>Holiday Packages</h1>

      {packages.map((pkg, packageIndex) => (
        <div
          key={pkg.id}
          style={{
            background: "#fff",
            borderRadius: 10,
            marginBottom: 40,
            overflow: "hidden",
            boxShadow:
              "0 0 10px rgba(0,0,0,.1)",
          }}
        >
          <img
            src={pkg.bgImage}
            alt=""
            style={{
              width: "100%",
              height: 260,
              objectFit: "cover",
            }}
          />

          <div style={{ padding: 25 }}>
            <h2>{pkg.name}</h2>

            <p>{pkg.duration}</p>

            <p>{pkg.kmLimit}</p>

            <label>
              <input
                type="checkbox"
                checked={
                  pkg.agencyData.operatingStatus
                }
                onChange={() =>
                  toggleOperating(packageIndex)
                }
              />

              {"  "}
              I'm Operating This Package
            </label>

            <br />
            <br />

            <table
              style={{
                width: "100%",
              }}
            >
              <thead>
                <tr>
                  <th>Vehicle</th>

                  <th>Rate</th>
                </tr>
              </thead>

              <tbody>
                {pkg.agencyData.vehicleRates.map(
                  (vehicle, vehicleIndex) => (
                    <tr key={vehicleIndex}>
                      <td>
                        <input
                          disabled={
                            !pkg.agencyData
                              .operatingStatus
                          }
                          value={vehicle.vehicle}
                          onChange={(e) =>
                            changeVehicleName(
                              packageIndex,
                              vehicleIndex,
                              e.target.value
                            )
                          }
                        />
                      </td>

                      <td>
                        <input
                          disabled={
                            !pkg.agencyData
                              .operatingStatus
                          }
                          type="number"
                          value={vehicle.price}
                          onChange={(e) =>
                            changeVehicleRate(
                              packageIndex,
                              vehicleIndex,
                              e.target.value
                            )
                          }
                        />
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>

            <br />

            <button
              disabled={
                !pkg.agencyData.operatingStatus
              }
              onClick={() =>
                savePackage(pkg)
              }
            >
              Save
            </button>

            {"  "}

            <button
              disabled={
                !pkg.agencyData.operatingStatus
              }
              onClick={() =>
                submitPackage(pkg)
              }
            >
              Submit To Admin
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}