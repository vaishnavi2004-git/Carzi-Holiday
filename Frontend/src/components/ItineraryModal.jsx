import { X, ChevronDown } from "lucide-react";

export default function ItineraryModal({
  open,
  onClose,
  pkg,
  showAll,
  setShowAll,
}) {
  if (!open || !pkg) return null;

  const itinerary = Array.isArray(pkg.itinerary) ? pkg.itinerary : [];

  const formattedItems =
    itinerary.length && typeof itinerary[0] === "object"
      ? itinerary
      : itinerary.map((day) => ({
          day,
          details: "",
        }));

  const visibleItems = showAll
    ? formattedItems
    : formattedItems.slice(0, 2);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl p-6 relative border border-gray-100">
        <button
          type="button"
          onClick={() => {
            setShowAll(false);
            onClose();
          }}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-sm font-semibold text-gray-800 mb-1">
          {pkg.name}
        </h2>

        <p className="text-xs text-gray-400 mb-4 pb-3 border-b">
          Itinerary
        </p>

        <div className="max-h-[55vh] overflow-y-auto space-y-3 pr-1">
          {visibleItems.map((item, idx) => (
            <div key={idx} className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center mt-0.5">
                {idx + 1}
              </span>

              <div className="flex-1">
                <p className="font-medium text-sm text-gray-700">
                  {item.day}
                </p>

                {item.images?.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 mb-3">
                    {item.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        className="w-full h-52 object-cover rounded-lg border shadow-sm"
                      />
                    ))}
                  </div>
                )}

                {Array.isArray(item.details) ? (
                  <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600">
                    {item.details.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-600 whitespace-pre-line">
                    {item.details}
                  </p>
                )}
              </div>
            </div>
          ))}

          {!showAll && formattedItems.length > 2 && (
            <button
              onClick={() => setShowAll(true)}
              className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-700 font-medium"
            >
              Show all days
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}