/* global ReadableStream, WritableStream, AbortController, setTimeout, clearTimeout */

// An abort must reject an operation which waits for data that never arrives or for a free worker, and it
// must cancel the streams that are still being read.

import * as zip from "../zip-lib.js";

const CONTENT = "0123456789".repeat(1000);
const TIMEOUT = 20000;

export { test };

async function test() {
	zip.configure({ useWebWorkers: true, maxWorkers: 1, chunkSize: 64, workerStarvationTimeout: Infinity });
	try {
		const data = await createZipFile();
		await abortsTheBufferingOfVolumes(data);
		await abortsAppendZip(data);
		await cancelsTheVolumesWhenOneFails(data);
		await cancelsTheUnreadVolumes(data);
		await abortsAStalledReader(data);
		await abortsAReadWaitingForAWorker(data);
		await releasesTheSourceWhenTheSignalIsAlreadyAborted(data);
	} finally {
		await zip.terminateWorkers();
		zip.resetConfiguration();
	}
}

async function createZipFile() {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { useWebWorkers: false });
	await zipWriter.add("a.txt", new zip.TextReader(CONTENT));
	await zipWriter.add("b.txt", new zip.TextReader(CONTENT));
	return zipWriter.close();
}

async function abortsAppendZip(data) {
	for (const before of [true, false]) {
		const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		const controller = new AbortController();
		let pulled, cancelled;
		const readable = new ReadableStream({
			pull(stream) {
				pulled = true;
				if (before) {
					stream.enqueue(data);
					stream.close();
				} else {
					controller.abort();
				}
			},
			cancel() {
				cancelled = true;
			}
		}, { highWaterMark: 0 });
		if (before) {
			controller.abort();
		}
		const append = writer.appendZip(readable, { readerOptions: { signal: controller.signal } });
		await expectFailure(append, "buffering an appended stream");
		assert(before ? !pulled : cancelled, "a pre-abort must skip the read and a later abort must cancel it");
		await writer.appendZip(new zip.Uint8ArrayReader(data));
		const reader = new zip.ZipReader(new zip.Uint8ArrayReader(await writer.close()), { strictness: "strict" });
		assert((await reader.getEntries()).length == 2, "the writer must stay usable after an aborted append");
		await reader.close();
	}
}

async function abortsTheBufferingOfVolumes(data) {
	const volume = getSource(data);
	const stalledVolume = getSource();
	const controller = new AbortController();
	const entries = new zip.ZipReader([volume.readable, stalledVolume.readable], { signal: controller.signal }).getEntries();
	await abortLater(controller);
	await expectFailure(entries, "the buffering of the volumes");
	assert(stalledVolume.cancelled, "the stalled volume must be cancelled");
}

async function cancelsTheVolumesWhenOneFails() {
	const stalledVolume = getSource();
	const failingVolume = new ReadableStream({
		pull() {
			throw new Error("network error");
		}
	});
	await expectFailure(new zip.ZipReader([stalledVolume.readable, failingVolume]).getEntries(), "a failing volume");
	assert(stalledVolume.cancelled, "the other volume must be cancelled");
}

async function cancelsTheUnreadVolumes() {
	const volumes = [getSource(), getSource()];
	await new zip.ZipReader(volumes.map(({ readable }) => readable)).close();
	assert(volumes.every(({ cancelled }) => cancelled), "the unread volumes must be cancelled");
}

async function abortsAStalledReader(data) {
	class StalledReader extends zip.Uint8ArrayReader {

		readUint8Array(index, length) {
			return this.stalled ? new Promise(() => { }) : super.readUint8Array(index, length);
		}
	}
	const reader = new StalledReader(data);
	const [entry] = await new zip.ZipReader(reader).getEntries();
	reader.stalled = true;
	const readController = new AbortController();
	let aborted;
	const content = entry.getData(new WritableStream({ abort(reason) { aborted = reason; } }), { signal: readController.signal });
	await abortLater(readController);
	await expectFailure(content, "the local file header");
	assert(aborted && aborted === await content.catch(error => error), "the local header abort must reach the destination");
	const listController = new AbortController();
	const entries = new zip.ZipReader(reader).getEntries({ signal: listController.signal });
	await abortLater(listController);
	await expectFailure(entries, "the central directory");
}

async function abortsAReadWaitingForAWorker(data) {
	const entries = await new zip.ZipReader(new zip.Uint8ArrayReader(data)).getEntries();
	let release;
	const released = new Promise(resolve => release = resolve);
	let started;
	const running = new Promise(resolve => started = resolve);
	const content = entries[0].getData(new zip.TextWriter(), {
		onstart() {
			started();
			return released;
		}
	});
	await running;
	const controller = new AbortController();
	const waitingContent = entries[1].getData(new zip.TextWriter(), { signal: controller.signal });
	await abortLater(controller);
	try {
		await expectFailure(waitingContent, "a read waiting for a worker");
	} finally {
		release();
	}
	assert(await content == CONTENT, "the running read must complete");
	assert(await entries[1].getData(new zip.TextWriter()) == CONTENT, "the worker must be available for the next read");
}

async function releasesTheSourceWhenTheSignalIsAlreadyAborted() {
	const controller = new AbortController();
	controller.abort();
	const source = getSource();
	const { readable, writable } = new zip.ZipReaderStream({ signal: controller.signal });
	const piped = source.readable.pipeTo(writable);
	await expectFailure(readable.getReader().read(), "an aborted signal");
	await expectFailure(piped, "the source of an aborted stream");
	assert(source.cancelled, "the source must be cancelled");
}

// a source without data never ends
function getSource(data) {
	const source = {
		readable: new ReadableStream({
			start(controller) {
				controller.enqueue(data || new Uint8Array(10));
				if (data) {
					controller.close();
				}
			},
			cancel() {
				source.cancelled = true;
			}
		})
	};
	return source;
}

async function abortLater(controller) {
	await new Promise(resolve => setTimeout(resolve, 50));
	controller.abort();
}

async function expectFailure(promise, label) {
	let timeoutId;
	const timeout = new Promise((_, reject) => timeoutId = setTimeout(() => reject(), TIMEOUT));
	let result;
	try {
		await Promise.race([promise, timeout]);
		result = "completed";
	} catch (error) {
		if (error) {
			return;
		}
		result = "did not settle";
	} finally {
		clearTimeout(timeoutId);
	}
	throw new Error(label + ": expected an error, the operation " + result);
}

function assert(condition, message) {
	if (!condition) {
		throw new Error(message);
	}
}
