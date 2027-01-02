/* global ReadableStream, setTimeout, clearTimeout */

// The options limiting getData() to a check can be passed to the constructors. arrayBuffer() and the
// readable property of the entries of a ZipReaderStream always return the content, they have nothing else
// to return.

import * as zip from "../zip-lib.js";
import { readTextFromReadable } from "../stream-helpers.js";

const CONTENT = "0123456789".repeat(100);
const PASSWORD = "password";
const TIMEOUT = 20000;

export { test };

async function test() {
	try {
		for (const useWebWorkers of [false, true]) {
			zip.configure({ chunkSize: 128, useWebWorkers });
			for (const password of [undefined, PASSWORD]) {
				const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { password });
				await zipWriter.add("file.txt", new zip.TextReader(CONTENT));
				const data = await zipWriter.close();
				for (const options of [{}, { checkPasswordOnly: true }, { checkOverlappingEntryOnly: true }]) {
					await checkOptions(data, Object.assign({ password }, options));
				}
			}
		}
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkOptions(data, options) {
	const label = Object.keys(options).join();
	const checkOnly = options.checkPasswordOnly || options.checkOverlappingEntryOnly;
	const [entry] = await new zip.ZipReader(new zip.Uint8ArrayReader(data), options).getEntries();
	const arrayBuffer = await withTimeout(entry.arrayBuffer(), "arrayBuffer() with " + label);
	if (arrayBuffer.byteLength != CONTENT.length) {
		throw new Error("unexpected content returned by arrayBuffer() with " + label);
	}
	const [otherEntry] = await new zip.ZipReader(new zip.Uint8ArrayReader(data), options).getEntries();
	const content = await otherEntry.getData(new zip.TextWriter());
	if (content != (checkOnly ? undefined : CONTENT)) {
		throw new Error("unexpected result returned by getData() with " + label);
	}
	const source = new ReadableStream({
		start(controller) {
			controller.enqueue(data);
			controller.close();
		}
	});
	const { value } = await source.pipeThrough(new zip.ZipReaderStream(options)).getReader().read();
	if (await withTimeout(readTextFromReadable(value.readable), "ZipReaderStream with " + label) != CONTENT) {
		throw new Error("unexpected content returned by ZipReaderStream with " + label);
	}
}

async function withTimeout(promise, label) {
	let timeoutId;
	const timeout = new Promise((_, reject) =>
		timeoutId = setTimeout(() => reject(new Error(label + " did not settle")), TIMEOUT));
	try {
		return await Promise.race([promise, timeout]);
	} finally {
		clearTimeout(timeoutId);
	}
}
