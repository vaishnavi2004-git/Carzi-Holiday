import { useState } from "react";

export default function ItinerarySection({ itinerary }) {
  const [selectedImages, setSelectedImages] = useState({});
  const [expanded, setExpanded] = useState({});

  return (
    <div className="mt-10">
      <h2 className="text-3xl font-bold mb-8">
        Tour Itinerary
      </h2>

      <div className="space-y-6 max-w-5xl mx-auto">
        {itinerary.map((day, index) => {
          const images = day.images || (day.image ? [day.image] : []);

          const selected = selectedImages[index] ?? 0;

          const isExpanded = expanded[index];

          const details =
            Array.isArray(day.details)
              ? day.details.join("\n")
              : day.details || "";

          return (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md border overflow-hidden"
            >
              <div className="md:flex">

                {/* LEFT IMAGE */}

                <div className="md:w-2/5">
                  {images.length > 0 && (
                    <img
                      src={images[selected]}
                      alt={day.day}
                      className="w-full h-56 object-cover"
                    />
                  )}

                  {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 p-2">
                      {images.map((img, imgIndex) => (
                        <img
                          key={imgIndex}
                          src={img}
                          alt=""
                          onClick={() =>
                            setSelectedImages((prev) => ({
                              ...prev,
                              [index]: imgIndex,
                            }))
                          }
                          className={`h-14 w-full object-cover rounded cursor-pointer border-2 ${
                            selected === imgIndex
                              ? "border-orange-500"
                              : "border-transparent hover:border-orange-300"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* RIGHT CONTENT */}

                <div className="md:w-3/5 p-6">

                  <h3 className="text-xl font-bold text-orange-600 mb-4">
                    {day.day}
                  </h3>

                  <div
                    className={`whitespace-pre-line text-gray-700 leading-7 ${
                      !isExpanded ? "line-clamp-4" : ""
                    }`}
                  >
                    {details}
                  </div>

                  {details.length > 250 && (
                    <button
                      onClick={() =>
                        setExpanded((prev) => ({
                          ...prev,
                          [index]: !prev[index],
                        }))
                      }
                      className="mt-4 text-orange-600 font-semibold hover:underline"
                    >
                      {isExpanded
                        ? "Show Less ▲"
                        : "Show Full Itinerary ▼"}
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}