/* global TextEncoder, Response, Blob */


import * as zip from "../zip-lib.js";

const FILENAMES = ["file0.txt", "file1.txt", "file2.txt"];
const CONTENT = "Lorem ipsum dolor sit amet. ".repeat(20);
const CENTRAL_RECORD_LENGTH = 46;
const END_OF_DIRECTORY_LENGTH = 22;

export { test };

// Entries sharing the same compressed data must not be readable by default: a small zip file could otherwise
// expand the same data once per entry.
async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const sharedHeaderData = await createSharedHeaderArchive();
		const nestedData = await createNestedArchive();
		for (const [array, strictness] of [[sharedHeaderData, "balanced"], [nestedData, "balanced"], [nestedData, "strict"]]) {
			await testRejected(array, { strictness });
			await testRejected(array, { strictness, checkOverlappingEntry: undefined });
		}
		for (const array of [sharedHeaderData, nestedData]) {
			await testRejected(array, {});
			await testAccepted(array, { checkOverlappingEntry: false });
			await testAccepted(array, { strictness: "tolerant" });
			await testRejected(array, { strictness: "tolerant", checkOverlappingEntry: true });
		}
		await testReadCount();
	} finally {
		await zip.terminateWorkers();
	}
}

async function testRejected(array, options) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), options);
	const [firstEntry, ...entries] = await zipReader.getEntries();
	await firstEntry.getData(new zip.Uint8ArrayWriter());
	for (const entry of entries) {
		let error;
		try {
			await entry.getData(new zip.Uint8ArrayWriter());
		} catch (thrown) {
			error = thrown;
		}
		if (!error || error.message != zip.ERR_OVERLAPPING_ENTRY || error.overlappingEntry !== firstEntry) {
			throw new Error("expected " + entry.filename + " to be rejected with " + JSON.stringify(options) + ", got " + (error ? error.message : "no error"));
		}
	}
	// reading again an entry already read is not an overlap
	await firstEntry.getData(new zip.Uint8ArrayWriter());
	await zipReader.close();
}

async function testAccepted(array, options) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), options);
	for (const entry of await zipReader.getEntries()) {
		const data = await entry.getData(new zip.Uint8ArrayWriter());
		if (data.length != entry.uncompressedSize) {
			throw new Error("unexpected length " + data.length);
		}
	}
	await zipReader.close();
}

// the check enabled by default must not cost any additional read, e.g. of the data descriptors
async function testReadCount() {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { dataDescriptor: true });
	for (const filename of FILENAMES) {
		await zipWriter.add(filename, new zip.TextReader(CONTENT));
	}
	const array = await zipWriter.close();
	const readCount = await countReads(array, {});
	const readCountUnchecked = await countReads(array, { checkOverlappingEntry: false });
	const readCountChecked = await countReads(array, { checkOverlappingEntry: true });
	if (readCount != readCountUnchecked || readCountChecked <= readCount) {
		throw new Error("unexpected number of reads: " + [readCount, readCountUnchecked, readCountChecked]);
	}
}

async function countReads(array, options) {
	let count = 0;
	class CountingReader extends zip.Uint8ArrayReader {
		readUint8Array(offset, length) {
			count++;
			return super.readUint8Array(offset, length);
		}
	}
	const zipReader = new zip.ZipReader(new CountingReader(array), options);
	for (const entry of await zipReader.getEntries()) {
		const text = await entry.getData(new zip.TextWriter());
		if (text != CONTENT) {
			throw new Error("unexpected content");
		}
	}
	await zipReader.close();
	return count;
}

// all the central directory records point to the same local file header
async function createSharedHeaderArchive() {
	const { localData, record } = await createSingleEntry();
	return createArchive(localData, FILENAMES.map(filename => createRecord(record, filename)));
}

// each entry has its own valid local file header, and the data of each stored entry contains the entries that follow
async function createNestedArchive() {
	let content = new TextEncoder().encode(CONTENT);
	const records = [];
	const headerLengths = [];
	for (const filename of [...FILENAMES].reverse()) {
		const { localData, record } = await createSingleEntry(filename, content);
		headerLengths.unshift(localData.length - content.length);
		records.unshift(record);
		content = localData;
	}
	let offset = 0;
	records.forEach((record, indexRecord) => {
		new DataView(record.buffer).setUint32(42, offset, true);
		offset += headerLengths[indexRecord];
	});
	return createArchive(content, records);
}

async function createSingleEntry(filename = FILENAMES[0], content = new TextEncoder().encode(CONTENT)) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0, dataDescriptor: false, extendedTimestamp: false });
	await zipWriter.add(filename, new zip.Uint8ArrayReader(content));
	const array = await zipWriter.close();
	const directoryOffset = new DataView(array.buffer, array.byteOffset).getUint32(array.length - END_OF_DIRECTORY_LENGTH + 16, true);
	return { localData: array.slice(0, directoryOffset), record: array.slice(directoryOffset, array.length - END_OF_DIRECTORY_LENGTH) };
}

function createRecord(record, filename) {
	const newRecord = record.slice();
	newRecord.set(new TextEncoder().encode(filename), CENTRAL_RECORD_LENGTH);
	return newRecord;
}

async function createArchive(localData, records) {
	const directory = new Uint8Array(await new Response(new Blob(records)).arrayBuffer());
	const endOfDirectory = new Uint8Array(END_OF_DIRECTORY_LENGTH);
	const view = new DataView(endOfDirectory.buffer);
	view.setUint32(0, 0x06054b50, true);
	view.setUint16(8, records.length, true);
	view.setUint16(10, records.length, true);
	view.setUint32(12, directory.length, true);
	view.setUint32(16, localData.length, true);
	return new Uint8Array(await new Response(new Blob([localData, directory, endOfDirectory])).arrayBuffer());
}
