import axios from "axios";
import fs from "fs";

export async function downloadImage(url, savePath) {

    if (fs.existsSync(savePath)) {
        console.log("Already exists:", savePath);
        return;
    }

    const response = await axios({
        url,
        method: "GET",
        responseType: "stream"
    });

    const writer = fs.createWriteStream(savePath);

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", reject);
    });
}