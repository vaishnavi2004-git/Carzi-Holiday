export default function VehiclePricingSection({
  rates,
  onVehicleChange,
  onPriceChange,
  onAddVehicle,
  onDeleteVehicle,
}) {
  return (
    <div className="mt-10 max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex justify-between items-center mb-5">

        <h2 className="text-2xl font-bold">
          Vehicle Pricing
        </h2>

        <button
          onClick={onAddVehicle}
          className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          + Add Vehicle
        </button>

      </div>

      {/* Vehicle List */}
      <div className="space-y-3">

        {rates.map((vehicle, index) => (

          <div
            key={index}
            className="bg-white border rounded-xl shadow-sm px-5 py-4"
          >

            <div className="grid grid-cols-12 gap-4 items-center">

              {/* Vehicle */}
              <div className="col-span-5">

                <label className="text-xs font-medium text-gray-500">
                  Vehicle
                </label>

                <input
                  value={vehicle.vehicle}
                  onChange={(e) =>
                    onVehicleChange(index, e.target.value)
                  }
                  placeholder="Vehicle Name"
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-400 outline-none"
                />

              </div>

              {/* Price */}
              <div className="col-span-4">

                <label className="text-xs font-medium text-gray-500">
                  Price (₹)
                </label>

                <input
                  type="number"
                  value={vehicle.price}
                  onChange={(e) =>
                    onPriceChange(index, e.target.value)
                  }
                  placeholder="Price"
                  className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-400 outline-none"
                />

              </div>

              {/* Delete */}
              <div className="col-span-3 flex justify-end">

                <button
                  onClick={() => onDeleteVehicle(index)}
                  className="mt-5 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
                >
                  Delete
                </button>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}