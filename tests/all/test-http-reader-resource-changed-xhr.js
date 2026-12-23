/* global queueMicrotask */

import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
const FILENAME = "lorem.txt";
const CONTENT_URL = "https://resource-changed-xhr.invalid/lorem.zip";

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	const { XMLHttpRequest } = globalThis;
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT));
		const data = await zipWriter.close();

		await readEntry(data, ["last-modified: Mon, 13 Jul 2026 10:00:00 GMT"]);
		await readEntry(data, ["etag: \"build:1\""]);
		await expectResourceChangedError(data, [
			"last-modified: Mon, 13 Jul 2026 10:00:00 GMT",
			"last-modified: Mon, 13 Jul 2026 10:45:00 GMT"
		]);
		await expectResourceChangedError(data, ["etag: \"build:1\"", "etag: \"build:2\""]);
	} finally {
		globalThis.XMLHttpRequest = XMLHttpRequest;
		await zip.terminateWorkers();
	}
}

function getXMLHttpRequestClass(data, validatorHeaders) {
	let requestCount = 0;
	return class {

		constructor() {
			this.listeners = {};
			this.requestHeaders = {};
		}

		addEventListener(type, listener) {
			this.listeners[type] = listener;
		}

		open(method, url) {
			this.url = url;
		}

		setRequestHeader(name, value) {
			this.requestHeaders[name.toLowerCase()] = value;
		}

		getAllResponseHeaders() {
			return this.responseHeaders.map(header => header + "\r\n").join("");
		}

		send() {
			if (this.url != CONTENT_URL) {
				throw new Error("unexpected url: " + this.url);
			}
			const [start, lastIndex] = this.requestHeaders.range.replace(/^bytes=/, "").split("-").map(Number);
			const end = Math.min(lastIndex, data.length - 1);
			this.status = 206;
			this.response = data.slice(start, end + 1).buffer;
			this.responseHeaders = [
				"accept-ranges: bytes",
				"content-range: bytes " + start + "-" + end + "/" + data.length,
				validatorHeaders[Math.min(requestCount, validatorHeaders.length - 1)]
			];
			requestCount++;
			queueMicrotask(() => this.listeners.load());
		}
	};
}

async function readEntry(data, validatorHeaders) {
	globalThis.XMLHttpRequest = getXMLHttpRequestClass(data, validatorHeaders);
	const zipReader = new zip.ZipReader(new zip.HttpReader(CONTENT_URL, { useXHR: true, useRangeHeader: true }));
	try {
		const [entry] = await zipReader.getEntries();
		if (await entry.getData(new zip.TextWriter()) != TEXT_CONTENT) {
			throw new Error("unexpected content");
		}
	} finally {
		await zipReader.close();
	}
}

async function expectResourceChangedError(data, validatorHeaders) {
	let error;
	try {
		await readEntry(data, validatorHeaders);
	} catch (testError) {
		error = testError;
	}
	if (!error || error.message != zip.ERR_HTTP_RESOURCE_CHANGED) {
		throw new Error("expected " + zip.ERR_HTTP_RESOURCE_CHANGED + ", got " + (error ? error.message : "no error"));
	}
}
