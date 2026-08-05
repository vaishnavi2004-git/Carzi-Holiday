import { DESTINATIONS } from "./destinationDictionary.js";

/**
 * Returns the best possible search query.
 */
export function extractLandmark(text = "", state = "") {

    text = text.replace(/\n/g, " ");

    //----------------------------------------------------
    // STEP 1
    // Check dictionary
    //----------------------------------------------------

    for (const key of Object.keys(DESTINATIONS)) {

        if (
            text.toLowerCase().includes(
                key.toLowerCase()
            )
        ) {

            console.log(
                "Dictionary Match:",
                key
            );

            return DESTINATIONS[key];

        }
    }

    //----------------------------------------------------
    // STEP 2
    // Automatic extractor
    //----------------------------------------------------

    const parts = text.split(
        /→|,|;|\||-/
    );

    let best = "";

    for (let part of parts) {

        part = part.trim();

        if (part.length > best.length) {
            best = part;
        }

    }

    best = best
        .replace(/Day\s*\d+/gi, "")
        .replace(/\(.*?\)/g, "")
        .replace(/\s+/g, " ")
        .trim();

    if (best.length >= 3) {

        console.log(
            "Extractor Match:",
            best
        );

        return `${best} ${state} India`;

    }

    //----------------------------------------------------
    // STEP 3
    // Final fallback
    //----------------------------------------------------

    console.log(
        "Fallback:",
        state
    );

    return `${state} Tourism India`;
}