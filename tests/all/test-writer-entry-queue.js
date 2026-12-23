/* global setTimeout, clearTimeout, navigator, WritableStream */

// The number of entries a ZipWriter processes at once is limited by maxWorkers for each writer, not
// for the whole process. When the limit was shared by every writer, a writer whose output stopped
// accepting data kept its entries in the queue and blocked add() in every other writer. The same
// shared limit made nested zip files deadlock: the entries of the outer zip file waited for the
// nested zip files to be filled, while the entries of the nested zip files waited for a free slot.

import * as zip from "../zip-lib.js";

const MAX_WORKERS = 2;
const STALLED_ENTRIES = 3;
const NESTED_ZIP_FILES = 3;
const TIMEOUT = 10000;
const DATA_LENGTH = 512 * 1024;

export { test };

async function test() {
	zip.configure({ maxWorkers: MAX_WORKERS });
	try {
		await stalledWriterDoesNotBlockOtherWriters();
		await nestedZipFilesComplete();
	} finally {
		zip.configure({ maxWorkers: (typeof navigator != "undefined" && navigator.hardwareConcurrency) || 2 });
		await zip.terminateWorkers();
	}
}

async function stalledWriterDoesNotBlockOtherWriters() {
	const data = createData();
	const pendingWrites = [];
	let stalled = true;
	const stalledWritable = new WritableStream({
		write() {
			if (stalled) {
				return new Promise(resolve => pendingWrites.push(resolve));
			}
		}
	}, { highWaterMark: 1 });
	const stalledWriter = new zip.ZipWriter(stalledWritable);
	const stalledAdds = [];
	for (let indexEntry = 0; indexEntry < STALLED_ENTRIES; indexEntry++) {
		stalledAdds.push(stalledWriter.add("stalled-" + indexEntry + ".bin", new zip.Uint8ArrayReader(data)));
	}
	try {
		await waitFor(() => pendingWrites.length > 0, "the output of the stalled writer to receive data");
		const otherWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		const completed = await withTimeout(otherWriter.add("other.bin", new zip.Uint8ArrayReader(data)));
		if (!completed) {
			throw new Error("add() in a ZipWriter did not complete while another ZipWriter had " + STALLED_ENTRIES + " entries waiting for its output");
		}
		const otherData = await otherWriter.close();
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(otherData));
		const [entry] = await zipReader.getEntries();
		const content = await entry.getData(new zip.Uint8ArrayWriter());
		await zipReader.close();
		if (!equals(content, data)) {
			throw new Error("the entry added while another ZipWriter was stalled was not read back unchanged");
		}
	} finally {
		stalled = false;
		pendingWrites.splice(0).forEach(resolve => resolve());
		await Promise.all(stalledAdds);
		await stalledWriter.close();
	}
}

async function nestedZipFilesComplete() {
	const outerWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	const nestedWriters = [];
	const outerAdds = [];
	for (let indexZip = 0; indexZip < NESTED_ZIP_FILES; indexZip++) {
		const nestedWriter = new zip.ZipWriterStream();
		nestedWriters.push(nestedWriter);
		outerAdds.push(outerWriter.add("nested-" + indexZip + ".zip", nestedWriter.readable));
	}
	const fillNestedZipFiles = Promise.all(nestedWriters.map(async (nestedWriter, indexZip) => {
		await nestedWriter.zipWriter.add("file.txt", new zip.TextReader("content " + indexZip));
		await nestedWriter.zipWriter.close();
	}));
	const completed = await withTimeout(Promise.all([fillNestedZipFiles, Promise.all(outerAdds)]));
	if (!completed) {
		throw new Error("adding " + NESTED_ZIP_FILES + " nested zip files with maxWorkers set to " + MAX_WORKERS + " did not complete");
	}
	const data = await outerWriter.close();
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const entries = await zipReader.getEntries();
	for (const [indexZip, entry] of entries.entries()) {
		const nestedReader = new zip.ZipReader(new zip.BlobReader(await entry.getData(new zip.BlobWriter())));
		const [nestedEntry] = await nestedReader.getEntries();
		const text = await nestedEntry.getData(new zip.TextWriter());
		await nestedReader.close();
		if (text != "content " + indexZip) {
			throw new Error("unexpected content in " + entry.filename + ": " + text);
		}
	}
	await zipReader.close();
	if (entries.length != NESTED_ZIP_FILES) {
		throw new Error("expected " + NESTED_ZIP_FILES + " nested zip files, got " + entries.length);
	}
}

async function withTimeout(promise) {
	let timeout;
	const timedOut = new Promise(resolve => timeout = setTimeout(() => resolve(false), TIMEOUT));
	try {
		return await Promise.race([promise.then(() => true), timedOut]);
	} finally {
		clearTimeout(timeout);
	}
}

async function waitFor(condition, description) {
	const start = Date.now();
	while (!condition()) {
		if (Date.now() - start > TIMEOUT) {
			throw new Error("timed out waiting for " + description);
		}
		await new Promise(resolve => setTimeout(resolve, 10));
	}
}

function createData() {
	const data = new Uint8Array(DATA_LENGTH);
	for (let index = 0; index < data.length; index++) {
		data[index] = (index * 7919) % 251;
	}
	return data;
}

function equals(left, right) {
	if (left.length != right.length) {
		return false;
	}
	for (let index = 0; index < left.length; index++) {
		if (left[index] != right[index]) {
			return false;
		}
	}
	return true;
}
