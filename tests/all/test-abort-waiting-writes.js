/* global ReadableStream, AbortController, setTimeout, clearTimeout */

// An abort must reject an entry which waits for its turn, for the previous entries or for the writer, and
// the entries added before and after it must be written normally.

import * as zip from "../zip-lib.js";

const TIMEOUT = 20000;

export { test };

async function test() {
	try {
		for (const useWebWorkers of [false, true]) {
			// the entries wait for a free slot, then for the entry added before them
			for (const maxWorkers of [1, 4]) {
				zip.configure({ useWebWorkers, maxWorkers });
				for (const options of [{}, { bufferedWrite: true }, { dataDescriptor: false }]) {
					await abortsBehindAStalledEntry(options);
				}
			}
			zip.configure({ useWebWorkers, maxWorkers: 4 });
			await abortsBehindAStalledWriter();
		}
	} finally {
		await zip.terminateWorkers();
		zip.resetConfiguration();
	}
}

async function abortsBehindAStalledEntry(options) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), options);
	const gate = getGate();
	const first = zipWriter.add("first.txt", new ReadableStream({
		async pull(controller) {
			await gate.opened;
			controller.enqueue(new Uint8Array([102, 105, 114, 115, 116, 46, 116, 120, 116]));
			controller.close();
		}
	}));
	const aborted = addAbortedEntry(zipWriter);
	const last = addEntry(zipWriter, "last.txt");
	await expectAbort(aborted);
	const replacement = addEntry(zipWriter, "aborted.txt");
	gate.open();
	await Promise.all([first, last, replacement]);
	await checkEntries(await zipWriter.close(), ["first.txt", "last.txt", "aborted.txt"]);
}

async function abortsBehindAStalledWriter() {
	const gate = getGate();
	class StalledWriter extends zip.Uint8ArrayWriter {

		async writeUint8Array(array) {
			await gate.opened;
			return super.writeUint8Array(array);
		}
	}
	const zipWriter = new zip.ZipWriter(new StalledWriter(), { keepOrder: false });
	const first = addEntry(zipWriter, "first.txt");
	await delay(50);
	const aborted = addAbortedEntry(zipWriter);
	const last = addEntry(zipWriter, "last.txt");
	await expectAbort(aborted);
	gate.open();
	await Promise.all([first, last]);
	await checkEntries(await zipWriter.close(), ["first.txt", "last.txt"]);
}

function getGate() {
	const gate = {};
	gate.opened = new Promise(resolve => gate.open = resolve);
	return gate;
}

function addEntry(zipWriter, name, options) {
	return zipWriter.add(name, new zip.TextReader(name), options);
}

function addAbortedEntry(zipWriter) {
	const controller = new AbortController();
	setTimeout(() => controller.abort(), 100);
	return addEntry(zipWriter, "aborted.txt", { signal: controller.signal });
}

async function expectAbort(promise) {
	let timeoutId;
	const timeout = new Promise(resolve => timeoutId = setTimeout(() => resolve("the entry did not settle"), TIMEOUT));
	const result = await Promise.race([promise.then(() => "the entry was added", error => error), timeout]);
	clearTimeout(timeoutId);
	if (!result || result.name != "AbortError") {
		throw new Error("expected an AbortError, got: " + result);
	}
}

async function checkEntries(data, expectedFilenames) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict", checkCrc32: true });
	const entries = await zipReader.getEntries();
	const filenames = entries.map(({ filename }) => filename);
	if (filenames.slice().sort().join() != expectedFilenames.slice().sort().join()) {
		throw new Error("unexpected entries: " + filenames.join());
	}
	for (const entry of entries) {
		if (await entry.getData(new zip.TextWriter()) != entry.filename) {
			throw new Error("unexpected content for " + entry.filename);
		}
	}
}

function delay(duration) {
	return new Promise(resolve => setTimeout(resolve, duration));
}
