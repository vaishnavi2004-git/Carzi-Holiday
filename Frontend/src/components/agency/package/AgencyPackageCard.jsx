import ItinerarySection from "./ItinerarySection";
import VehiclePricingSection from "./VehiclePricingSection";
import AgencyControls from "./AgencyControls";

export default function AgencyPackageCard({
  pkg,
  packageIndex,
  changeVehicleName,
  changeVehicleRate,
  toggleOperating,
  savePackage,
  submitPackage,
  addVehicle,
  deleteVehicle,
})

{
   const heroImage =
    pkg.bgImage ||
    pkg.itinerary?.[0]?.image ||
    pkg.itinerary?.[0]?.images?.[0] ||
    "/holiday-images/default-package.jpg";
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-10">

      {/* Hero */}
      <img
  src={heroImage}
  alt={pkg.name}
  onError={(e) => {
    e.currentTarget.src = "/holiday-images/default-package.jpg";
  }}
  className="w-full h-80 object-cover rounded-t-2xl"
/>

      <div className="p-8">

       <h1 className="text-xl font-bold">
        {pkg.displayName || pkg.name}
      </h1>

        <div className="flex gap-8 mt-4 text-gray-600">

          <span>🗓 {pkg.duration}</span>

          <span>🚗 {pkg.kmLimit}</span>

          <span>
            📍 {pkg.itinerary.length} Days
          </span>

          <span>
            🚙 {pkg.agencyData.vehicleRates.length} Vehicle Types
          </span>

        </div>

        <ItinerarySection
          itinerary={pkg.itinerary}
        />

        <VehiclePricingSection
          rates={pkg.agencyData.vehicleRates}
          onVehicleChange={(vehicleIndex, value) =>
              changeVehicleName(
                  packageIndex,
                  vehicleIndex,
                  value
              )
          }
          onPriceChange={(vehicleIndex, value) =>
              changeVehicleRate(
                  packageIndex,
                  vehicleIndex,
                  value
              )
          }
          onAddVehicle={() =>
              addVehicle(packageIndex)
          }
          onDeleteVehicle={(vehicleIndex) =>
              deleteVehicle(
                  packageIndex,
                  vehicleIndex
              )
          }
        />
        <AgencyControls
            operatingStatus={pkg.agencyData.operatingStatus}
            approvalStatus={pkg.agencyData.approvalStatus}
            onToggle={() => toggleOperating(packageIndex)}
            onSave={() => savePackage(pkg)}
            onSubmit={() => submitPackage(pkg)}
        />

      </div>

    </div>
  );
}