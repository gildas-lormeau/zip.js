/* global btoa */
import * as zip from "../zip-lib.js";

const FILENAME = "lorem.txt";
const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.";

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
	} finally {
		await zip.terminateWorkers();
	}
}

function wrapBase64(dataURI) {
	const commaIndex = dataURI.indexOf(",");
	const payload = dataURI.slice(commaIndex + 1);
	return dataURI.slice(0, commaIndex + 1) + payload.replace(/(.{16})/g, "$1\r\n") + "\n";
}
