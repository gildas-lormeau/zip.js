/* global btoa, TextDecoder */
import * as zip from "../zip-lib.js";

const FILENAME = "lorem.txt";
const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.";
const REPLACED_TEXT_CONTENT = "Aliquam erat volutpat. Sed do eiusmod tempor.";

export { test };

async function test() {
	try {
		zip.configure({ chunkSize: 128, useWebWorkers: false });
		const zipWriter = new zip.ZipWriter(new zip.Data64URIWriter());
		await zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT));
		const data64Uri = await zipWriter.close();
		const wrappedUri = wrapBase64(data64Uri);
		const zipReader = new zip.ZipReader(new zip.Data64URIReader(wrappedUri));
		const entries = await zipReader.getEntries();
		const text = await entries[0].getData(new zip.TextWriter());
		await zipReader.close();
		if (text != TEXT_CONTENT) {
			throw new Error("reading a data URI with whitespace in its base64 payload must return the entry content");
		}
		const zipFs = new zip.ZipFS();
		const entry = zipFs.addData64URI(FILENAME, wrapBase64("data:text/plain;base64," + btoa(TEXT_CONTENT)));
		if (entry.uncompressedSize != TEXT_CONTENT.length) {
			throw new Error("the size of a data URI with whitespace in its base64 payload must ignore the whitespace");
		}
		if (await entry.getText() != TEXT_CONTENT) {
			throw new Error("reading a filesystem entry added from a wrapped data URI must return its content");
		}
		entry.replaceData64URI(wrapBase64("data:text/plain;base64," + btoa(REPLACED_TEXT_CONTENT)));
		if (entry.uncompressedSize != REPLACED_TEXT_CONTENT.length) {
			throw new Error("the size of a replaced data URI must ignore the whitespace");
		}
		if (await entry.getText() != REPLACED_TEXT_CONTENT) {
			throw new Error("reading a filesystem entry replaced with a wrapped data URI must return its content");
		}
		await testSmallReads();
	} finally {
		await zip.terminateWorkers();
	}
}

async function testSmallReads() {
	const reader = new zip.Data64URIReader(wrapBase64("data:text/plain;base64," + btoa(TEXT_CONTENT)));
	if (reader.size != TEXT_CONTENT.length) {
		throw new Error("the size of the reader must ignore the whitespace");
	}
	for (let length = 1; length <= 7; length++) {
		let text = "";
		for (let offset = 0; offset < reader.size; offset += length) {
			const array = await reader.readUint8Array(offset, Math.min(length, reader.size - offset));
			text += new TextDecoder().decode(array);
		}
		if (text != TEXT_CONTENT) {
			throw new Error("reading a wrapped data URI by " + length + " bytes must return its content");
		}
	}
}

function wrapBase64(dataURI) {
	const commaIndex = dataURI.indexOf(",");
	const payload = dataURI.slice(commaIndex + 1);
	return dataURI.slice(0, commaIndex + 1) + payload.replace(/(.{16})/g, "$1\r\n") + "\n";
}
