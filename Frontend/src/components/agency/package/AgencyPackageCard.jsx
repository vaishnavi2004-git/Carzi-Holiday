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
      {pkg.arrivalPoint && (
        <div className="mb-4">
          <span className="inline-flex items-center rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
            📍 From {pkg.arrivalPoint}
          </span>
        </div>
      )}
       <h1 className="text-xl font-bold">
        {pkg.displayName || pkg.name}
      </h1>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">

  <div className="bg-orange-50 rounded-xl p-4 text-center">
    <div className="text-orange-600 text-xl">🗓</div>
    <p className="text-xs text-gray-500 mt-1">Duration</p>
    <p className="font-semibold">{pkg.duration}</p>
  </div>

  <div className="bg-orange-50 rounded-xl p-4 text-center">
    <div className="text-orange-600 text-xl">🚗</div>
    <p className="text-xs text-gray-500 mt-1">KM Limit</p>
    <p className="font-semibold">{pkg.kmLimit}</p>
  </div>

  <div className="bg-orange-50 rounded-xl p-4 text-center">
    <div className="text-orange-600 text-xl">📍</div>
    <p className="text-xs text-gray-500 mt-1">Days</p>
    <p className="font-semibold">
      {pkg.itinerary.length}
    </p>
  </div>

  <div className="bg-orange-50 rounded-xl p-4 text-center">
    <div className="text-orange-600 text-xl">🚙</div>
    <p className="text-xs text-gray-500 mt-1">Vehicles</p>
    <p className="font-semibold">
      {pkg.agencyData.vehicleRates.length}
    </p>
  </div>

</div>
<div className="border-t border-gray-200 my-10"></div>
        <ItinerarySection
          itinerary={pkg.itinerary}
        />
<div className="border-t border-gray-200 my-10"></div>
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