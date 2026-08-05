import fs from "fs";
import path from "path";
import slugify from "slugify";

import { searchImage } from "./imageSearch.js";
import { downloadImage } from "./fileUtils.js";
import { extractLandmark } from "./landmarkExtractor.js";

const IMAGE_ROOT = path.resolve(
    process.cwd(),
    "../Frontend/public/holiday-images"
);

export async function processPackage(stateName, pkg) {

    const stateSlug = slugify(stateName, {
        lower: true,
        strict: true,
    });

    const packageSlug = slugify(pkg.name, {
        lower: true,
        strict: true,
    });

    const packageFolder = path.join(
        IMAGE_ROOT,
        stateSlug,
        packageSlug
    );

    fs.mkdirSync(packageFolder, {
        recursive: true,
    });

    console.log("\n--------------------------------");
    console.log(pkg.name);
    console.log("--------------------------------");

    // -----------------------
    // Cover Image
    // -----------------------

    if (!pkg.bgImage) {

        const coverQuery = extractLandmark(
    pkg.name +
    " " +
    pkg.itinerary
        .map(d => d.day)
        .join(" "),
    stateName
);

        const cover = await searchImage(
            coverQuery
        );

        if (cover) {

            const coverPath =
                path.join(
                    packageFolder,
                    "cover.jpg"
                );

            await downloadImage(
                cover,
                coverPath
            );

            pkg.bgImage =
                `/holiday-images/${stateSlug}/${packageSlug}/cover.jpg`;

            console.log("✔ Cover Downloaded");
        }
    }

    // -----------------------
    // Itinerary Images
    // -----------------------

    if (!pkg.itinerary)
        return;

    for (let i = 0; i < pkg.itinerary.length; i++) {

        const day = pkg.itinerary[i];

        if (
            day.images &&
            day.images.length
        ) {
            continue;
        }

        const landmark =
            extractLandmark(
                day.details,
                stateName
            );

        console.log(
            "Searching:",
            landmark
        );

        const image =
            await searchImage(
                landmark
            );

        if (!image) {
            console.log("No image");
            continue;
        }

        const filename =
            `day${i + 1}.jpg`;

        const savePath =
            path.join(
                packageFolder,
                filename
            );

        await downloadImage(
            image,
            savePath
        );

        day.images = [
            `/holiday-images/${stateSlug}/${packageSlug}/${filename}`
        ];

        console.log(
            "✔",
            filename
        );
    }
}