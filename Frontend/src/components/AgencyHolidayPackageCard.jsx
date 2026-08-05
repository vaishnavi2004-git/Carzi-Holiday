import React from "react";

export default function AgencyHolidayPackageCard({
  pkg,
  packageIndex,

  onViewItinerary,

  onToggleOperating,

  onVehicleNameChange,
  onVehicleRateChange,

  onSave,
  onSubmit,
}) {
  const agencyData = pkg.agencyData || {
  operatingStatus: false,
  vehicleRates: pkg.rates || [],
};

const vehicleRates = agencyData.vehicleRates;
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-10 border border-orange-100">

      {/* Hero Image */}
      {pkg.bgImage && (
        <img
            src={pkg.bgImage}
            alt={pkg.name}
            className="w-full h-72 object-cover"
        />
        )}

      <div className="p-6">

        {/* Package Details */}
        <div className="flex justify-between items-start flex-wrap gap-5">

          <div>

            <h2 className="text-3xl font-bold text-gray-800">
              {pkg.name}
            </h2>

            <p className="text-gray-500 mt-2">
              {pkg.duration}
            </p>

            <div className="flex gap-3 mt-4 flex-wrap">

              <button
                onClick={() => onViewItinerary(pkg)}
                className="text-orange-600 underline"
              >
                View Full Itinerary
              </button>

              <span className="px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600">
                📍 {pkg.kmLimit}
              </span>

            </div>

          </div>

          <div>

            <label className="flex items-center gap-3">

              <input
                type="checkbox"
                checked={agencyData.operatingStatus}
                onChange={() =>
                  onToggleOperating(packageIndex)
                }
              />

              <span className="font-semibold">
                I'm Operating This Package
              </span>

            </label>

          </div>

        </div>

        {/* Vehicle Table */}

        <div className="mt-8 overflow-x-auto">

          <table className="w-full border">

            <thead>

              <tr className="bg-orange-500 text-white">

                <th className="text-left p-3">
                  Vehicle
                </th>

                <th className="text-left p-3">
                  Price
                </th>

              </tr>

            </thead>

            <tbody>

              {(vehicleRates || []).map((vehicle, vehicleIndex) => (
                <tr
                  key={vehicleIndex}
                  className="border-b"
                >

                  <td className="p-3">

                    <input
                      className="w-full border rounded-lg px-3 py-2"
                      disabled={
                        !agencyData.operatingStatus
                      }
                      value={vehicle.vehicle}
                      onChange={(e) =>
                        onVehicleNameChange(
                          packageIndex,
                          vehicleIndex,
                          e.target.value
                        )
                      }
                    />

                  </td>

                  <td className="p-3">

                    <input
                      type="number"
                      className="w-full border rounded-lg px-3 py-2"
                      disabled={
                        !agencyData.operatingStatus
                      }
                      value={vehicle.price}
                      onChange={(e) =>
                        onVehicleRateChange(
                          packageIndex,
                          vehicleIndex,
                          e.target.value
                        )
                      }
                    />

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        {/* Buttons */}

        <div className="mt-8 flex justify-end gap-3">

          <button
            disabled={!agencyData.operatingStatus}
            onClick={() => onSave(pkg)}
            className="px-5 py-2 rounded-lg bg-gray-700 text-white disabled:bg-gray-300"
          >
            Save
          </button>

          <button
            disabled={!agencyData.operatingStatus}
            onClick={() => onSubmit(pkg)}
            className="px-5 py-2 rounded-lg bg-orange-500 text-white disabled:bg-gray-300"
          >
            Submit
          </button>

        </div>

      </div>

    </div>
  );
}