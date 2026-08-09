import { useNavigate } from "react-router-dom";

export default function AgencyRouteCard({ pkg }) {
  const navigate = useNavigate();

  const coverImage =
    pkg.bgImage ||
    pkg.itinerary?.[0]?.image ||
    pkg.itinerary?.[0]?.images?.[0] ||
    "/holiday-images/default-package.jpg";

  return (
    <div className="bg-white rounded-3xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-[520px]">

      {/* Cover Image */}
      <img
        draggable={false}
        src={coverImage}
        alt={pkg.name}
        onError={(e) => {
          e.currentTarget.src = "/holiday-images/default-package.jpg";
        }}
        className="w-full h-52 object-cover"
      />

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">

        {/* Arrival Badge */}
        {pkg.arrivalPoint && (
          <div className="mb-3">
            <span className="inline-flex items-center bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1 rounded-full">
              📍 From {pkg.arrivalPoint}
            </span>
          </div>
        )}

        {/* Package Name */}
        <h2 className="text-xl font-bold leading-snug line-clamp-2 min-h-[52px]">
          {(pkg.displayName || pkg.name || "")
            .replace(/^From\s+[^•]+•\s*/i, "")
            .replace(/^From\s+[^•]+•\s*/i, "")
            .trim()}
        </h2>

        {/* Duration */}
        <div className="flex items-center justify-between mt-2 text-gray-600 text-sm">

          <span>🗓 {pkg.duration}</span>

          <span>🚗 {pkg.kmLimit}</span>

        </div>

        {/* Bottom Stats */}
        <div className="flex items-center justify-between mt-4 text-gray-600 text-sm">

          <span>📌 {pkg.itinerary?.length || 0} Days</span>

          <span>🚙 {pkg.rates?.length || 0} Vehicles</span>

        </div>

        {/* Push button to bottom */}
        <div className="mt-auto pt-6">

          <button
            type="button"
            onClick={() =>
              navigate(
                `/agency/packages/${encodeURIComponent(pkg.state)}/${pkg.id}`
              )
            }
            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition"
          >
            View Package
          </button>

        </div>

      </div>

    </div>
  );
}