import * as zip from "../zip-lib.js";

const EXPECTED_MIME_TYPES = {
	"lorem.txt": "text/plain",
	"lorem.atom": "application/atom+xml",
	"lorem.davmount": "application/davmount+xml",
	"lorem.msi": "application/x-ms-installer",
	"lorem.vrm": "x-world/x-vrml",
	"lorem.xof": "x-world/x-vrml",
	"lorem.avif": "image/avif",
	"lorem.plb": "application/vnd.3gpp.pic-bw-large",
	"lorem.psb": "application/vnd.3gpp.pic-bw-small",
	"lorem.PNG": "image/png",
	"lorem.wasm": "application/wasm",
	"lorem.mjs": "text/javascript",
	"lorem.cjs": "text/javascript",
	"lorem.jxl": "image/jxl",
	"lorem.glb": "model/gltf-binary",
	"lorem.gltf": "model/gltf+json",
	"lorem.toml": "application/toml",
	"lorem.json": "application/json",
	"lorem.m4a": "audio/mp4",
	"lorem.mp4a": "audio/mp4",
	"lorem.mp2": "audio/mpeg",
	"lorem.mpeg": "video/mpeg",
	"lorem.ttf": "font/ttf",
	"lorem.ttc": "font/collection",
	"lorem.heic": "image/heic",
	"lorem.heics": "image/heic-sequence",
	"lorem.heif": "image/heif",
	"lorem.heifs": "image/heif-sequence",
	"lorem.x3d": "model/x3d+xml",
	"lorem.x3dz": "model/x3d+xml",
	"lorem.ts": "video/mp2t",
	"lorem.m2t": "video/mp2t",
	"lorem.m2ts": "video/mp2t",
	"lorem.ggs": "application/vnd.geogebra.slides",
	"lorem.unknownext": "application/octet-stream",
	"lorem": "application/octet-stream",
	"lorem.constructor": "application/octet-stream"
};

export { test };

async function test() {
	for (const [filename, expectedMimeType] of Object.entries(EXPECTED_MIME_TYPES)) {
		if (zip.getMimeType(filename) != expectedMimeType) {
			throw new Error(filename + ": " + zip.getMimeType(filename));
		}
	}
	if (zip.getMimeType() != "application/octet-stream") {
		throw new Error();
	}
}
