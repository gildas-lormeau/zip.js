/* global btoa */
import * as zip from "../zip-lib.js";

const FILENAME = "data.bin";
const PREFIX = "data:application/octet-stream;base64,";
// 256 bytes, so that the base64 payload contains "+", "/" and "=="
const CONTENT = Uint8Array.from({ length: 256 }, (_, index) => 255 - index);
const PAYLOAD = btoa(String.fromCharCode(...CONTENT));
const ENCODED_PAYLOADS = {
	"encodeURIComponent()": encodeURIComponent(PAYLOAD),
	"lowercase digits": PAYLOAD.replace(/\+/g, "%2b").replace(/\//g, "%2f").replace(/=/g, "%3d"),
	"fragment after encoded padding": encodeURIComponent(PAYLOAD) + "#page=2",
	"padding only": PAYLOAD.replace(/=/g, "%3D"),
	"line breaks": PAYLOAD.replace(/(.{76})/g, "$1%0D%0A")
};

export { test };

async function test() {
	try {
		zip.configure({ chunkSize: 128, useWebWorkers: false });
		for (const [label, payload] of Object.entries(ENCODED_PAYLOADS)) {
			await testPayload(label, PREFIX + payload);
		}
		await testZip();
		await testInvalidPayload();
	} finally {
		await zip.terminateWorkers();
	}
}

async function testPayload(label, dataURI) {
	const reader = new zip.Data64URIReader(dataURI);
	checkContent(label, reader.size, await reader.readUint8Array(0, reader.size));
	const zipFs = new zip.ZipFS();
	const entry = zipFs.addData64URI(FILENAME, dataURI);
	checkContent(label + ", filesystem entry", entry.uncompressedSize, await entry.getUint8Array());
}

async function testZip() {
	const zipWriter = new zip.ZipWriter(new zip.Data64URIWriter());
	await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(CONTENT));
	const dataURI = await zipWriter.close();
	const dataStart = dataURI.indexOf(",") + 1;
	const encodedDataURI = dataURI.slice(0, dataStart) + encodeURIComponent(dataURI.slice(dataStart));
	const zipReader = new zip.ZipReader(new zip.Data64URIReader(encodedDataURI));
	const [entry] = await zipReader.getEntries();
	const content = await entry.getData(new zip.Uint8ArrayWriter());
	await zipReader.close();
	checkContent("zip file", entry.uncompressedSize, content);
}

async function testInvalidPayload() {
	const reader = new zip.Data64URIReader(PREFIX + "%zz" + PAYLOAD);
	let errorThrown;
	try {
		await reader.readUint8Array(0, reader.size);
	} catch {
		errorThrown = true;
	}
	if (!errorThrown) {
		throw new Error("reading a data URI with an invalid percent-encoded sequence must throw");
	}
}

function checkContent(label, size, content) {
	if (size != CONTENT.length) {
		throw new Error("unexpected size (" + label + "): " + size);
	}
	if (content.length != CONTENT.length || content.some((value, index) => value != CONTENT[index])) {
		throw new Error("unexpected content (" + label + ")");
	}
}
