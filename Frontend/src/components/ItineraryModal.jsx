import { X, MapPin, Image as ImageIcon } from "lucide-react";

export default function ItineraryModal({
  open,
  onClose,
  pkg,
}) {
  if (!open || !pkg) return null;

  const itinerary = Array.isArray(pkg.itinerary) ? pkg.itinerary : [];

  const getTextBlocks = (details) => {
    if (Array.isArray(details)) {
      return details
        .map((item) => String(item).trim())
        .filter(Boolean);
    }

    if (!details) return [];

    return String(details)
      .split(/\n+/)
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const cleanText = (text) =>
    String(text)
      .replace(/^[-•●▪◦*]\s*/, "")
      .trim();

  const getImages = (item) => {
    if (Array.isArray(item.images)) {
      return item.images.filter(Boolean);
    }

    if (item.image) {
      return [item.image];
    }

    return [];
  };

  /*
   * Places day images naturally between the relevant description blocks.
   *
   * If a day has:
   *   4 paragraphs + 2 images
   *
   * the images are placed after paragraph 2 and paragraph 4.
   *
   * If there are 2 images, they are kept together in one row.
   */
  const buildContent = (details, images) => {
    const texts = getTextBlocks(details).map(cleanText);
    const validImages = Array.isArray(images)
      ? images.filter(Boolean)
      : [];

    if (!texts.length && !validImages.length) return [];

    if (!validImages.length) {
      return texts.map((text, index) => ({
        type: "text",
        text,
        key: `text-${index}`,
      }));
    }

    if (!texts.length) {
      return [
        {
          type: "images",
          images: validImages,
          key: "images-only",
        },
      ];
    }

    const result = [];

    /*
     * With 1 image: place it around the middle/end of the
     * descriptive content.
     *
     * With multiple images: distribute image groups through
     * the text rather than putting everything at the bottom.
     */
    const imagePosition = Math.max(
      1,
      Math.ceil(texts.length / (validImages.length + 1))
    );

    let imageIndex = 0;

    texts.forEach((text, index) => {
      result.push({
        type: "text",
        text,
        key: `text-${index}`,
      });

      const shouldInsert =
        imageIndex < validImages.length &&
        (
          index + 1 === imagePosition * (imageIndex + 1) ||
          index === texts.length - 1
        );

      if (shouldInsert) {
        /*
         * If there are two images, deliberately keep them together.
         * This gives a clean Word-like two-column image row.
         */
        if (
          validImages.length - imageIndex >= 2 &&
          validImages.length === 2
        ) {
          result.push({
            type: "images",
            images: validImages.slice(imageIndex, imageIndex + 2),
            key: `images-${imageIndex}`,
          });
          imageIndex += 2;
        } else {
          result.push({
            type: "images",
            images: [validImages[imageIndex]],
            key: `images-${imageIndex}`,
          });
          imageIndex += 1;
        }
      }
    });

    /*
     * Safety fallback.
     */
    if (imageIndex < validImages.length) {
      result.push({
        type: "images",
        images: validImages.slice(imageIndex),
        key: `images-${imageIndex}`,
      });
    }

    return result;
  };

  const renderParagraph = (text) => {
    /*
     * Make attraction/place names visually prominent.
     *
     * Example:
     * "Meenakshi Amman Temple: famous for..."
     *
     * becomes:
     * orange/bold title + normal descriptive text.
     */
    const colonIndex = text.indexOf(":");

    if (colonIndex > 0 && colonIndex < 85) {
      const heading = text.slice(0, colonIndex + 1);
      const description = text.slice(colonIndex + 1).trim();

      return (
        <p
          className="
            m-0
            text-[14px]
            sm:text-[15px]
            leading-[1.6]
            text-slate-600
          "
        >
          <span
            className="font-bold"
            style={{ color: "#C2410C" }}
          >
            {heading}
          </span>{" "}
          {description}
        </p>
      );
    }

    return (
      <p
        className="
          m-0
          text-[14px]
          sm:text-[15px]
          leading-[1.6]
          text-slate-600
        "
      >
        {text}
      </p>
    );
  };

  const renderImages = (images, dayTitle) => {
    if (!images?.length) return null;

    /*
     * One image:
     * centered and reasonably sized.
     * We do NOT stretch it to the width of the modal.
     */
    if (images.length === 1) {
      return (
        <div className="flex justify-center py-2">
          <div className="relative max-w-[78%]">
            <img
              src={images[0]}
              alt={dayTitle || "Itinerary"}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="
                block
                w-auto
                h-auto
                max-w-full
                max-h-[330px]
                object-contain
                rounded-xl
                shadow-md
                border
                border-slate-200
              "
            />
          </div>
        </div>
      );
    }

    /*
     * Two images:
     * always side-by-side.
     */
    if (images.length === 2) {
      return (
        <div className="grid grid-cols-2 gap-4 py-2">
          {images.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="
                flex
                justify-center
                items-center
                min-w-0
              "
            >
              <img
                src={image}
                alt={dayTitle || "Itinerary"}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="
                  block
                  w-auto
                  h-auto
                  max-w-full
                  max-h-[250px]
                  object-contain
                  rounded-xl
                  shadow-md
                  border
                  border-slate-200
                "
              />
            </div>
          ))}
        </div>
      );
    }

    /*
     * 3+ images:
     * responsive gallery, without making every image huge.
     */
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 py-2">
        {images.map((image, index) => (
          <div
            key={`${image}-${index}`}
            className="
              flex
              justify-center
              items-center
              min-w-0
            "
          >
            <img
              src={image}
              alt={dayTitle || "Itinerary"}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="
                block
                w-auto
                h-auto
                max-w-full
                max-h-[220px]
                object-contain
                rounded-xl
                shadow-md
                border
                border-slate-200
              "
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-slate-950/60
        backdrop-blur-[2px]
        p-3
        sm:p-5
      "
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* ================= MAIN MODAL ================= */}
      <div
        className="
          relative
          w-full
          max-w-5xl
          h-[78vh]
          bg-white
          rounded-2xl
          shadow-[0_25px_80px_rgba(0,0,0,0.25)]
          overflow-hidden
        "
        style={{
          fontFamily: "Calibri, Arial, sans-serif",
        }}
      >
        {/* ================= HEADER ================= */}
        <div
          className="
            relative
            z-30
            bg-white
            px-6
            sm:px-8
            py-5
            border-b
          "
          style={{
            borderColor: "#FED7AA",
          }}
        >
          <div className="pr-12">
            <h2
              className="
                text-lg
                sm:text-xl
                font-extrabold
                leading-6
              "
              style={{
                color: "#7C2D12",
              }}
            >
              {pkg.displayName || pkg.name}
            </h2>

            <div className="flex items-center gap-2 mt-2">
              <MapPin
                className="w-3.5 h-3.5"
                style={{ color: "#F97316" }}
              />

              <p
                className="text-xs sm:text-sm font-semibold"
                style={{ color: "#C2410C" }}
              >
                Tour Itinerary
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary"
            className="
              absolute
              top-5
              right-5
              w-9
              h-9
              rounded-full
              flex
              items-center
              justify-center
              text-slate-400
              hover:text-slate-700
              hover:bg-orange-50
              transition
            "
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= SCROLLABLE BODY ================= */}
        <div
          className="
            h-[calc(78vh-94px)]
            overflow-y-auto
            px-5
            sm:px-8
            lg:px-12
            py-7
          "
        >
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div
                className="
                  absolute
                  left-[18px]
                  top-5
                  bottom-5
                  w-[2px]
                  hidden
                  sm:block
                "
                style={{
                  background:
                    "linear-gradient(to bottom, #FDBA74, #FED7AA, #FFEDD5)",
                }}
              />

              <div className="space-y-9">
                {itinerary.map((item, idx) => {
                  const content = buildContent(
                    item.details,
                    getImages(item)
                  );

                  return (
                    <section
                      key={idx}
                      className="
                        relative
                        bg-white
                        rounded-xl
                        pb-8
                      "
                    >
                      {/* DAY HEADER */}
                      <div className="relative flex items-start gap-4 mb-5">
                        {/* Number */}
                        <div
                          className="
                            relative
                            z-10
                            flex-shrink-0
                            w-9
                            h-9
                            rounded-full
                            flex
                            items-center
                            justify-center
                            text-white
                            text-sm
                            font-extrabold
                            shadow-md
                            ring-4
                            ring-brown-50
                          "
                          style={{
                            background:
                                "linear-gradient(135deg,#a85d3b,#3F2416)",
                          }}
                        >
                          {idx + 1}
                        </div>

                        {/* Day title */}
                        <div className="pt-1">
                          <h3
                            className="
                              text-[17px]
                              sm:text-[19px]
                              font-extrabold
                              leading-6
                            "
                            style={{
                              color: "#5A321F",
                            }}
                          >
                            {item.day}
                          </h3>

                          <div
                            className="
                              mt-2
                              h-[3px]
                              w-12
                              rounded-full
                            "
                            style={{
                              background:
                                "linear-gradient(90deg,#F97316,#FDBA74)",
                            }}
                          />
                        </div>
                      </div>

                      {/* DAY CONTENT */}
                      <div
                        className="
                          ml-0
                          sm:ml-[52px]
                          space-y-3
                        "
                      >
                        {content.map((block) => {
                          if (block.type === "text") {
                            return (
                              <div key={block.key}>
                                {renderParagraph(block.text)}
                              </div>
                            );
                          }

                          return (
                            <div key={block.key}>
                              {renderImages(
                                block.images,
                                item.day
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Divider */}
                      {idx < itinerary.length - 1 && (
                        <div
                          className="
                            ml-0
                            sm:ml-[52px]
                            mt-8
                            border-b
                          "
                          style={{
                            borderColor: "#FDE7D3",
                          }}
                        />
                      )}
                    </section>
                  );
                })}
              </div>
            </div>

            {/* END OF ITINERARY */}
            {itinerary.length > 0 && (
              <div className="flex flex-col items-center py-5">
                <div
                  className="
                    flex
                    items-center
                    justify-center
                    w-10
                    h-10
                    rounded-full
                    mb-2
                  "
                  style={{
                    background: "#FFF7ED",
                    border: "1px solid #FED7AA",
                  }}
                >
                  <ImageIcon
                    className="w-4 h-4"
                    style={{ color: "#F97316" }}
                  />
                </div>

                <p
                  className="text-xs font-semibold"
                  style={{ color: "#621c00a3" }}
                >
                  End of Tour Itinerary
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
