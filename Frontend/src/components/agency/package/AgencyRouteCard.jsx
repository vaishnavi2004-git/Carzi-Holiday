import { useNavigate } from "react-router-dom";

export default function AgencyRouteCard({ pkg }) {
  const navigate = useNavigate();
   const coverImage =
      pkg.bgImage ||
      pkg.itinerary?.[0]?.image ||
      pkg.itinerary?.[0]?.images?.[0] ||
      "/holiday-images/default-package.jpg";
  const route =
    pkg.itinerary
      ?.map((day) => {
        if (!day?.day) return null;

        return day.day.includes("→")
          ? day.day.split("→")[1].trim()
          : day.day;
      })
      .filter(Boolean) || [];

  console.log(pkg.name, pkg.bgImage);
  console.log(pkg);
  console.log(pkg.itinerary);

  return (
    <div
  className="bg-white rounded-2xl shadow-md hover:shadow-xl transition relative z-50">

   <img
  draggable={false}
  src={coverImage}
  alt={pkg.name}
  onError={(e) => {
    e.currentTarget.src = "/holiday-images/default-package.jpg";
  }}
  className="w-full h-52 object-cover rounded-t-2xl"
/>


      <div className="p-5">

        <h1 className="text-3xl font-bold">
          {pkg.displayName || pkg.name}
        </h1>

        <p className="text-gray-500 mt-2">
          📍 {route.join(" → ")}
        </p>

        <div className="flex justify-between mt-4 text-gray-600">

          <span>🗓 {pkg.duration}</span>

          <span>🚗 {pkg.kmLimit}</span>

        </div>

        <div className="mt-2 text-gray-600">

          📌 {pkg.itinerary.length} Destinations

        </div>

        <button
        type="button"
        onClick={() => {
          console.log("CLICK");
          navigate(
            `/agency/packages/${encodeURIComponent(pkg.state)}/${pkg.id}`
          );
        }}
        className="relative z-[9999] w-full mt-6 bg-orange-500 text-white py-3 rounded-xl cursor-pointer"
      >
        View Package
      </button>
      </div>

    </div>
  );
}