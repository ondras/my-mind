import Backend from "./backend.js";
import * as app from "../my-mind.js";
import * as svg from "../svg.js";


export type Format = "svg" | "png";

export default class ImageBackend extends Backend {
	constructor() { super("image"); }

	async save(format: Format, transparent = true): Promise<string> {
		const serializer = new XMLSerializer();
		const encoder = new TextEncoder();

		let node = app.currentMap.node;
		if (!transparent) {
			// Both formats use this SVG. Keep the background out of the live map.
			node = node.cloneNode(true) as SVGSVGElement;
			node.prepend(svg.node("rect", { width: "100%", height: "100%", fill: "white" }));
		}

		let xmlStr = serializer.serializeToString(node);
		let encoded = encoder.encode(xmlStr);
		let byteString = [...encoded].map(byte => String.fromCharCode(byte)).join("");
		let base64 = btoa(byteString);
		let svgUrl = `data:image/svg+xml;base64,${base64}`;

		switch (format) {
			case "svg": return svgUrl;

			case "png":
				let img = await waitForImageLoad(svgUrl);
				let canvas = document.createElement("canvas");
				canvas.width = img.width;
				canvas.height = img.height;
				canvas.getContext("2d")!.drawImage(img, 0, 0);

				return new Promise((resolve, reject) => {
					canvas.toBlob(blob => {
						if (blob) { resolve(URL.createObjectURL(blob)); }
						else { reject(new Error("Could not create the PNG image.")); }
					}, "image/png");
				});
		}
	}

	download(href: string) {
		let link = document.createElement("a");
		link.download = app.currentMap.name;
		link.href = href;
		link.click();
	}
}

async function waitForImageLoad(src: string): Promise<HTMLImageElement> {
	let img = new Image();
	return new Promise((resolve, reject) => {
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error("Could not load the map image."));
		img.src = src;
	});
}
