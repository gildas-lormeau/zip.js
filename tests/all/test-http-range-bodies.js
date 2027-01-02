/* global Response, Headers, ReadableStream, setTimeout */

// The body of a range response must be read up to the size that was requested, and a body that is not read
// must be cancelled: it would hold its connection otherwise.

import * as zip from "../zip-lib.js";

const CONTENT = "0123456789".repeat(1000);
const CONTENT_URL = "https://range-bodies.invalid/file.zip";
const CHUNK = new Uint8Array(65536);
// more than the largest range requested, i.e. the end of the zip file
const MAX_CHUNKS = 8;

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0 });
		await zipWriter.add("file.txt", new zip.TextReader(CONTENT));
		const data = await zipWriter.close();
		await checkValidResponses(data);
		for (const options of [{}, { combineSizeEocd: true }, { preventHeadRequest: false }]) {
			await checkEndlessBodies(data, options);
			await checkRefusedResponses(data, options);
		}
		await checkEmptyChunks(data);
		await checkWrongBodies(data);
		await checkLateResponse(data);
	} finally {
		await zip.terminateWorkers();
		zip.resetConfiguration();
	}
}

async function checkValidResponses(data) {
	for (const options of [{}, { combineSizeEocd: true }]) {
		const content = await readContent(async (_, init) => getResponse(data, init), options);
		assert(content == CONTENT, "unexpected content");
	}
}

async function checkEndlessBodies(data, options) {
	const bodies = [];
	await expectFailure(readContent(async (_, init) => {
		const response = getResponse(data, init);
		return init.method == "HEAD" ? response : replaceBody(response, getEndlessBody(bodies));
	}, options));
	checkCancelled(bodies, "endless body");
}

async function checkRefusedResponses(data, options) {
	for (const status of [200, 404]) {
		const bodies = [];
		await expectFailure(readContent(async (_, { method }) => {
			const response = getResponse(data, { method: "HEAD" });
			return method == "HEAD" ? response : replaceBody(response, getEndlessBody(bodies), status);
		}, options));
		checkCancelled(bodies, "response with the status " + status);
	}
}

async function checkEmptyChunks(data) {
	const content = await readContent(async (_, init) => {
		const response = getResponse(data, init);
		const body = new Uint8Array(await response.arrayBuffer());
		return replaceBody(response, new ReadableStream({
			start(controller) {
				controller.enqueue(new Uint8Array());
				controller.enqueue(body);
				controller.close();
			}
		}));
	});
	assert(content == CONTENT, "unexpected content with empty chunks");
}

// the body holds the whole file instead of the range, and no Content-Range header tells it
async function checkWrongBodies(data) {
	const offset = 100;
	const size = 1000;
	for (const chunkSize of [data.length, size, 300]) {
		for (const wrongBody of [false, true]) {
			let initialized;
			const reader = new zip.HttpRangeReader(CONTENT_URL, {
				fetch: async (_, init) => initialized ?
					{ status: 206, statusText: "", headers: new Headers(), body: getChunks(wrongBody ? data : data.slice(offset, offset + size), chunkSize) } :
					getResponse(data, init)
			});
			await reader.init();
			initialized = true;
			const reading = readLength(reader.createReadable({ offset, size }));
			if (wrongBody) {
				await expectFailure(reading);
			} else {
				assert(await reading == size, "unexpected length of the range");
			}
		}
	}
}

function getChunks(data, chunkSize) {
	let offset = 0;
	return new ReadableStream({
		pull(controller) {
			if (offset < data.length) {
				controller.enqueue(data.slice(offset, offset + chunkSize));
				offset += chunkSize;
			} else {
				controller.close();
			}
		}
	});
}

async function readLength(readable) {
	const reader = readable.getReader();
	let length = 0;
	for (; ;) {
		const { done, value } = await reader.read();
		if (done) {
			return length;
		}
		length += value.length;
	}
}

async function checkLateResponse(data) {
	let respond, stalled;
	const requested = new Promise(resolve => stalled = resolve);
	const bodies = [];
	const reader = new zip.HttpRangeReader(CONTENT_URL, {
		forceRangeRequests: true,
		fetch: async (_, init) => {
			const response = getResponse(data, init);
			if (bodies.stalled) {
				await new Promise(resolve => {
					respond = resolve;
					stalled();
				});
				return replaceBody(response, getEndlessBody(bodies));
			}
			return response;
		}
	});
	await reader.init();
	bodies.stalled = true;
	const streamReader = reader.createReadable({ offset: 0, size: 100 }).getReader();
	await requested;
	const cancelled = streamReader.cancel();
	respond();
	await cancelled;
	await new Promise(resolve => setTimeout(resolve, 50));
	checkCancelled(bodies, "response received after the cancellation");
}

// a native Response does not support the streams of a polyfill
function replaceBody({ headers, status }, body, newStatus = status) {
	return { status: newStatus, statusText: "", headers, body };
}

function getEndlessBody(bodies) {
	const body = { chunks: 0 };
	bodies.push(body);
	return new ReadableStream({
		pull(controller) {
			body.chunks++;
			if (body.chunks > MAX_CHUNKS) {
				controller.error(new Error("too much data read"));
			} else {
				controller.enqueue(CHUNK);
			}
		},
		cancel() {
			body.cancelled = true;
		}
	});
}

function checkCancelled(bodies, label) {
	assert(bodies.length, label + ": expected a request");
	assert(bodies.every(({ cancelled }) => cancelled), label + ": expected every body to be cancelled");
}

function getResponse(data, { headers, method }) {
	const responseHeaders = { "Accept-Ranges": "bytes", "Content-Length": String(data.length) };
	const range = new Headers(headers || {}).get("Range");
	if (method == "HEAD" || !range) {
		return new Response(method == "HEAD" ? null : data, { status: 200, headers: responseHeaders });
	}
	const [, first, last] = /^bytes=(\d*)-(\d+)$/.exec(range);
	const start = first ? Number(first) : Math.max(0, data.length - Number(last));
	const end = first ? Math.min(Number(last), data.length - 1) : data.length - 1;
	return new Response(data.slice(start, end + 1), {
		status: 206,
		headers: { "Accept-Ranges": "bytes", "Content-Range": "bytes " + start + "-" + end + "/" + data.length }
	});
}

async function readContent(fetch, options) {
	const zipReader = new zip.ZipReader(new zip.HttpRangeReader(CONTENT_URL, Object.assign({ fetch }, options)));
	const [entry] = await zipReader.getEntries();
	return entry.getData(new zip.TextWriter());
}

async function expectFailure(promise) {
	try {
		await promise;
	} catch {
		return;
	}
	throw new Error("expected an error");
}

function assert(condition, message) {
	if (!condition) {
		throw new Error(message);
	}
}
