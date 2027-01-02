/* global AbortController, AbortSignal, Blob, WritableStream */

import * as zip from "../zip-lib.js";

// The reason of a signal is ignored by the engines below its support floor, which report an
// AbortError with no reason instead, so the identity of the rejection can only be asserted where
// AbortSignal exposes it.
const SUPPORTS_REASON = "reason" in AbortSignal.prototype;
// zip.ERR_ABORTED was exported by the fs entry points only until 24da4cb5, so this file held a copy of its
// text and the copy is what a rewording would have broken.
const ABORTED_MESSAGE = zip.ERR_ABORTED;

const TEXT_CONTENT = "Lorem ipsum dolor sit amet";
const FILENAME = "lorem.txt";

export { test };

// A signal already aborted when the operation starts must be honored without relying on the signal
// option of pipeTo, which the engines below its support floor ignore silently.
async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		await checkWriterRejects();
		await checkReaderRejects();
		await checkFilesystemReads();
		await checkFilesystemExports();
		await checkSuppliedWriterSignal();
		await checkWriterRejectsWithoutReason();
		await checkUnabortedSignalStillWorks();
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkWriterRejects() {
	const reason = new Error("aborted before add");
	const controller = new AbortController();
	controller.abort(reason);
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	const error = await captureError(() => zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT), { signal: controller.signal }));
	assertAborted(error, reason, "add()");
}

async function checkReaderRejects() {
	const data = await buildArchive();
	const reason = new Error("aborted before getData");
	const controller = new AbortController();
	controller.abort(reason);
	const source = new zip.Uint8ArrayReader(data);
	const reader = new zip.ZipReader(source);
	try {
		const [entry] = await reader.getEntries();
		let reads = 0;
		const read = source.readUint8Array.bind(source);
		source.readUint8Array = (...args) => {
			reads++;
			return read(...args);
		};
		const error = await captureError(() => entry.getData(new zip.TextWriter(), { signal: controller.signal }));
		assertAborted(error, reason, "getData()");
		assert(!reads, "an already cancelled read fetched a local header");
	} finally {
		await reader.close();
	}
}

async function checkFilesystemReads() {
	const fs = new zip.ZipFS();
	const file = fs.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
	const controller = new AbortController();
	const reason = new Error("cancel read");
	controller.abort(reason);
	const options = { signal: controller.signal };
	for (const preventClose of [false, true]) {
		let aborted;
		const writable = new WritableStream({
			abort(error) {
				aborted = error;
			}
		});
		const error = await captureError(() => file.getData(writable, { ...options, preventClose }));
		assertAborted(error, reason, "reading into a writable");
		assert(!writable.locked && aborted === (preventClose ? undefined : error), "unexpected writable state after cancellation");
		if (preventClose) {
			await writable.getWriter().close();
		}
	}
	assertAborted(await captureError(() => file.getText(undefined, options)), reason, "reading a stream");
	assert(await file.getText() == TEXT_CONTENT, "an aborted read consumed the stream");
	const text = fs.addText("text", TEXT_CONTENT);
	assertAborted(await captureError(() => text.getText(undefined, options)), reason, "reading stored text");
}

async function checkFilesystemExports() {
	for (const abortBefore of [true, false]) {
		const fs = new zip.ZipFS();
		fs.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
		fs.addText("second", TEXT_CONTENT);
		const controller = new AbortController();
		const reason = new Error("cancel export");
		let visited = 0;
		if (abortBefore) {
			controller.abort(reason);
		}
		const error = await captureError(() => fs.exportBlob({
			signal: controller.signal,
			async filter() {
				visited++;
				controller.abort(reason);
				return true;
			}
		}));
		assertAborted(error, reason, "exportBlob()");
		assert(visited == (abortBefore ? 0 : 1), "filtering continued after cancellation");
		const copy = new zip.ZipFS();
		await copy.importBlob(await fs.exportBlob());
		assert(await copy.find(FILENAME).getText() == TEXT_CONTENT, "an aborted export consumed the stream");
	}
}

async function checkSuppliedWriterSignal() {
	const fs = new zip.ZipFS();
	fs.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
	const controller = new AbortController();
	const reason = new Error("cancel writer");
	controller.abort(reason);
	const writer = new zip.ZipWriter(new zip.BlobWriter(), { signal: controller.signal });
	assertAborted(await captureError(() => fs.exportZip(writer)), reason, "exportZip(writer)");
	await fs.exportZip(writer, { signal: new AbortController().signal });
	const copy = new zip.ZipFS();
	await copy.importBlob(await writer.close());
	assert(await copy.find(FILENAME).getText() == TEXT_CONTENT, "an explicit export signal must override the writer signal");
}

async function checkWriterRejectsWithoutReason() {
	const controller = new AbortController();
	const signal = { aborted: true, reason: undefined, addEventListener: controller.signal.addEventListener.bind(controller.signal) };
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	const error = await captureError(() => zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT), { signal }));
	assert(error.name == "AbortError", "a signal aborted without a reason must reject with an AbortError, got " + error.name);
	assert(error.message == ABORTED_MESSAGE, "the error message must be " + JSON.stringify(ABORTED_MESSAGE) + ", got " + JSON.stringify(error.message));
}

async function checkUnabortedSignalStillWorks() {
	const controller = new AbortController();
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add(FILENAME, new zip.TextReader(TEXT_CONTENT), { signal: controller.signal });
	const data = await zipWriter.close();
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	try {
		const [entry] = await reader.getEntries();
		const content = await entry.getData(new zip.TextWriter(), { signal: controller.signal });
		assert(content == TEXT_CONTENT, "a signal that is not aborted must not interfere");
	} finally {
		await reader.close();
	}
}

async function buildArchive() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await writer.add(FILENAME, new zip.TextReader(TEXT_CONTENT));
	return writer.close();
}

async function captureError(run) {
	try {
		await run();
	} catch (error) {
		return error;
	}
	throw new Error("the operation must not resolve");
}

function assertAborted(error, reason, label) {
	if (SUPPORTS_REASON) {
		assert(error === reason, label + " must reject with the reason of an already aborted signal");
	} else {
		assert(error.name == "AbortError" && error.message == ABORTED_MESSAGE,
			label + " must reject with an AbortError when the signal carries no reason, got " + error.name + "/" + error.message);
	}
}

function assert(condition, message) {
	if (!condition) {
		throw new Error(message);
	}
}
