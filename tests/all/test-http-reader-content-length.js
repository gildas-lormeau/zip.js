/* global Response, queueMicrotask */

// The size announced by the HEAD response can differ from the size of the content, e.g. when the file
// changes between the two requests or when the server compresses the response and hides the
// Content-Encoding header. The content of the GET response is the one to store, and it must be complete.

import * as zip from "../zip-lib.js";

const CONTENT = "0123456789".repeat(500);
const CONTENT_URL = "https://content-length.invalid/file.txt";
const ANNOUNCED_LENGTHS = ["5000", "0", "1000", "9000", "-5", "100.5", "invalid", "5000, 5000", undefined];

export { test };

async function test() {
	const { XMLHttpRequest } = globalThis;
	try {
		for (const useWebWorkers of [false, true]) {
			zip.configure({ chunkSize: 128, useWebWorkers });
			for (const announcedLength of ANNOUNCED_LENGTHS) {
				for (const level of [0, 6]) {
					await checkEntry(announcedLength, { level }, { fetch: getFetchFunction(announcedLength) });
				}
				await checkFilesystemEntry(announcedLength);
			}
		}
		if (!XMLHttpRequest) {
			for (const announcedLength of ANNOUNCED_LENGTHS) {
				globalThis.XMLHttpRequest = getXMLHttpRequestClass(announcedLength);
				await checkEntry(announcedLength, {}, { useXHR: true });
			}
		}
	} finally {
		globalThis.XMLHttpRequest = XMLHttpRequest;
		await zip.terminateWorkers();
	}
}

async function checkEntry(announcedLength, entryOptions, httpOptions) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add("file.txt", new zip.HttpReader(CONTENT_URL, httpOptions), entryOptions);
	await checkContent(await zipWriter.close(), announcedLength);
}

async function checkFilesystemEntry(announcedLength) {
	const zipFs = new zip.fs.FS();
	zipFs.addHttpContent("file.txt", CONTENT_URL, { fetch: getFetchFunction(announcedLength) });
	await checkContent(await zipFs.exportUint8Array(), announcedLength);
}

async function checkContent(data, announcedLength) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict", checkCrc32: true });
	const [entry] = await zipReader.getEntries();
	const content = await entry.getData(new zip.TextWriter());
	await zipReader.close();
	if (entry.uncompressedSize != CONTENT.length || content != CONTENT) {
		throw new Error("expected " + CONTENT.length + " bytes with the announced length " + announcedLength + ", got " + content.length);
	}
}

function getFetchFunction(announcedLength) {
	return async (url, { method }) => method == "HEAD" ?
		new Response(null, { status: 200, headers: announcedLength === undefined ? {} : { "Content-Length": announcedLength } }) :
		new Response(CONTENT, { status: 200 });
}

function getXMLHttpRequestClass(announcedLength) {
	return class {

		constructor() {
			this.listeners = {};
		}

		addEventListener(type, listener) {
			this.listeners[type] = listener;
		}

		open(method) {
			this.method = method;
		}

		getAllResponseHeaders() {
			return this.method == "HEAD" && announcedLength !== undefined ? "content-length: " + announcedLength + "\r\n" : "content-type: text/plain\r\n";
		}

		send() {
			this.status = 200;
			this.response = Uint8Array.from(this.method == "HEAD" ? "" : CONTENT, character => character.charCodeAt(0)).buffer;
			queueMicrotask(() => this.listeners.load());
		}
	};
}
