import axios from "axios";

const API_KEY = process.env.PEXELS_API_KEY;
console.log("API KEY:", process.env.PEXELS_API_KEY);
const CACHE = new Map();

/**
 * Search Pexels for a landmark.
 * Returns image URL.
 */
export async function searchImage(query) {

    const queries = [

        query,

        query.replace("India", ""),

        query.replace("Tourism", ""),

        query.replace("Holiday", ""),

        query.replace("Package", ""),

    ];

    for (const q of queries) {

        try {

            const response = await axios.get(
                "https://api.pexels.com/v1/search",
                {
                    headers: {
                        Authorization: API_KEY,
                    },
                    params: {
                        query: q,
                        per_page: 8,
                        orientation: "landscape",
                    },
                }
            );

            if (
                response.data.photos.length
            ) {

                console.log(
                    "✔ Found:",
                    q
                );

                return response
                    .data
                    .photos[0]
                    .src
                    .large2x;

            }

        } catch {}

    }

    return null;
}