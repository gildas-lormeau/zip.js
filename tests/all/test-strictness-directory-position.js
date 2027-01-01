// The position of the central directory is stored in several places. When they disagree, another reader can
// find another central directory, and list other entries, so strict mode must reject the archive.
// - The disk where the central directory starts is relative to the volumes that the reader knows. A wrong number
//   must not turn off the checks of the position.
// - The Zip64 locator must point to the record that precedes it, because some readers ignore the locator offset
//   and read that record.
// - Some readers look for the Zip64 locator even if the end of central directory record holds the real values. It
//   must not be hidden in the last entry of the central directory, and no other Zip64 record must be hidden in the
//   extensible data of the one that is read.

/* global TextEncoder */

import * as zip from "../zip-lib.js";

const LOCAL_FILE_HEADER_LENGTH = 30;
const CENTRAL_FILE_HEADER_LENGTH = 46;
const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
const ZIP64_LOCATOR_LENGTH = 20;
const MAX_16_BITS = 0xffff;
const MAX_32_BITS = 0xffffffff;
const LISTED_FILENAME = "listed.txt";
const HIDDEN_FILENAME = "hidden.txt";
const EMPTY_ARRAY = new Uint8Array(0);

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	const localHeader = getLocalHeader(LISTED_FILENAME);
	const hiddenLocalHeader = getLocalHeader(HIDDEN_FILENAME);
	const directory = getDirectoryHeader(LISTED_FILENAME, 0);
	const hiddenDirectory = getDirectoryHeader(HIDDEN_FILENAME, localHeader.length);
	const offset = localHeader.length + hiddenLocalHeader.length;
	const { length } = directory;
	const localHeaders = concat(localHeader, hiddenLocalHeader);

	for (const diskNumber of [0, 1, 0xfffe]) {
		const shiftedHiddenDirectory = getDirectoryHeader(HIDDEN_FILENAME, localHeader.length - length);
		const name = "directory on disk " + diskNumber;
		await expectHiddenEntry(name, [concat(localHeaders, directory, shiftedHiddenDirectory,
			getEndOfDirectory({ diskNumber, length, offset }))], zip.WARNING_PREPENDED_DATA);
		await expectHiddenEntry(name + " (zip64)", [concat(localHeaders, directory, shiftedHiddenDirectory,
			getZip64EndOfDirectory({ diskNumber, length, offset }),
			getZip64Locator(offset + length * 2),
			getEndOfDirectory({ diskNumber: MAX_16_BITS, length: MAX_32_BITS, offset: MAX_32_BITS }))], zip.WARNING_PREPENDED_DATA);
	}
	await expectHiddenEntry("directory on the first volume", [
		concat(localHeaders, directory),
		concat(hiddenDirectory, getEndOfDirectory({ lastDiskNumber: 1, length, offset }))
	], zip.WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET);
	await expectBothEntries([
		concat(localHeaders, directory),
		concat(hiddenDirectory, getEndOfDirectory({ lastDiskNumber: 1, filesLength: 2, length: length * 2, offset }))
	]);

	const recordOffset = LOCAL_FILE_HEADER_LENGTH + LISTED_FILENAME.length;
	const contentLength = ZIP64_END_OF_CENTRAL_DIR_LENGTH + hiddenLocalHeader.length;
	const commentedLength = length + hiddenDirectory.length;
	const directoryOffset = recordOffset + contentLength;
	const nestedHiddenDirectory = getDirectoryHeader(HIDDEN_FILENAME, recordOffset + ZIP64_END_OF_CENTRAL_DIR_LENGTH);
	const content = concat(getZip64EndOfDirectory({ length: commentedLength, offset: directoryOffset }), hiddenLocalHeader);
	const archive = concat(getLocalHeader(LISTED_FILENAME, content),
		getDirectoryHeader(LISTED_FILENAME, 0, content, nestedHiddenDirectory),
		getZip64EndOfDirectory({ length, offset: directoryOffset + length }),
		getZip64Locator(recordOffset),
		getEndOfDirectory({ length: MAX_32_BITS, offset: MAX_32_BITS }));
	await expectHiddenRecord("zip64 locator", archive);

	const hiddenRecords = concat(hiddenDirectory,
		getZip64EndOfDirectory({ length, offset: offset + length }),
		getZip64Locator(offset + length * 2));
	const directoryWithRecords = getDirectoryHeader(LISTED_FILENAME, 0, EMPTY_ARRAY, hiddenRecords);
	await expectHiddenRecord("zip64 records in the last entry", concat(localHeaders, directoryWithRecords,
		getEndOfDirectory({ length: directoryWithRecords.length, offset })));

	const extensibleData = concat(hiddenDirectory,
		getZip64EndOfDirectory({ length, offset: offset + length + ZIP64_END_OF_CENTRAL_DIR_LENGTH }));
	for (const endOfDirectory of [{ length, offset }, { length: MAX_32_BITS, offset: MAX_32_BITS }]) {
		await expectHiddenRecord("zip64 record in the extensible data", concat(localHeaders, directory,
			getZip64EndOfDirectory({ length, offset, extensibleData }),
			getZip64Locator(offset + length),
			getEndOfDirectory(endOfDirectory)));
	}
	await zip.terminateWorkers();
}

async function expectHiddenEntry(name, volumes, expectedReason) {
	await expectAmbiguous(name, volumes, expectedReason);
	for (const strictness of ["balanced", "tolerant"]) {
		const { filenames, reasons } = await readFilenames(volumes, strictness);
		if (filenames != HIDDEN_FILENAME || !reasons.includes(expectedReason)) {
			throw new Error("unexpected result (" + name + ", " + strictness + "): " + filenames + " (" + reasons + ")");
		}
	}
}

async function expectHiddenRecord(name, archive) {
	await expectAmbiguous(name, [archive], zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY);
	for (const strictness of ["balanced", "tolerant"]) {
		const { filenames, reasons } = await readFilenames([archive], strictness);
		if (filenames != LISTED_FILENAME || !reasons.includes(zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY)) {
			throw new Error("unexpected result (" + name + ", " + strictness + "): " + filenames + " (" + reasons + ")");
		}
	}
}

async function expectBothEntries(volumes) {
	for (const strictness of ["strict", "balanced", "tolerant"]) {
		const { filenames, reasons } = await readFilenames(volumes, strictness);
		if (filenames.join() != [LISTED_FILENAME, HIDDEN_FILENAME].join() || reasons.length) {
			throw new Error("unexpected result (spanning directory, " + strictness + "): " + filenames + " (" + reasons + ")");
		}
	}
}

async function expectAmbiguous(name, volumes, expectedReason) {
	let result;
	try {
		result = (await readFilenames(volumes, "strict")).filenames;
	} catch (error) {
		if (error.message != zip.ERR_AMBIGUOUS_ARCHIVE || error.reason != expectedReason) {
			throw error;
		}
	}
	if (result) {
		throw new Error("the archive should be rejected in strict mode (" + name + "): " + result);
	}
}

async function readFilenames(volumes, strictness) {
	const readers = volumes.map(volume => new zip.Uint8ArrayReader(volume));
	const zipReader = new zip.ZipReader(readers.length > 1 ? readers : readers[0], { strictness });
	const entries = await zipReader.getEntries();
	await zipReader.close();
	return { filenames: entries.map(({ filename }) => filename), reasons: zipReader.warnings.map(({ reason }) => reason) };
}

function getLocalHeader(filename, content = EMPTY_ARRAY) {
	const { array, view } = getRecord(LOCAL_FILE_HEADER_LENGTH, 0x04034b50);
	view.setUint16(4, 20, true);
	view.setUint32(18, content.length, true);
	view.setUint32(22, content.length, true);
	view.setUint16(26, filename.length, true);
	return concat(array, new TextEncoder().encode(filename), content);
}

function getDirectoryHeader(filename, offset, content = EMPTY_ARRAY, comment = EMPTY_ARRAY) {
	const { array, view } = getRecord(CENTRAL_FILE_HEADER_LENGTH, 0x02014b50);
	view.setUint16(4, 20, true);
	view.setUint16(6, 20, true);
	view.setUint32(20, content.length, true);
	view.setUint32(24, content.length, true);
	view.setUint16(28, filename.length, true);
	view.setUint16(32, comment.length, true);
	view.setUint32(42, offset, true);
	return concat(array, new TextEncoder().encode(filename), comment);
}

function getEndOfDirectory({ lastDiskNumber = 0, diskNumber = 0, filesLength = 1, length, offset }) {
	const { array, view } = getRecord(END_OF_CENTRAL_DIR_LENGTH, 0x06054b50);
	view.setUint16(4, lastDiskNumber, true);
	view.setUint16(6, diskNumber, true);
	view.setUint16(8, filesLength, true);
	view.setUint16(10, filesLength, true);
	view.setUint32(12, length, true);
	view.setUint32(16, offset, true);
	return array;
}

function getZip64EndOfDirectory({ diskNumber = 0, length, offset, extensibleData = EMPTY_ARRAY }) {
	const { array, view } = getRecord(ZIP64_END_OF_CENTRAL_DIR_LENGTH, 0x06064b50);
	view.setBigUint64(4, BigInt(ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12 + extensibleData.length), true);
	view.setUint16(12, 45, true);
	view.setUint16(14, 45, true);
	view.setUint32(20, diskNumber, true);
	view.setBigUint64(24, 1n, true);
	view.setBigUint64(32, 1n, true);
	view.setBigUint64(40, BigInt(length), true);
	view.setBigUint64(48, BigInt(offset), true);
	return concat(array, extensibleData);
}

function getZip64Locator(offset) {
	const { array, view } = getRecord(ZIP64_LOCATOR_LENGTH, 0x07064b50);
	view.setBigUint64(8, BigInt(offset), true);
	view.setUint32(16, 1, true);
	return array;
}

function getRecord(length, signature) {
	const array = new Uint8Array(length);
	const view = new DataView(array.buffer);
	view.setUint32(0, signature, true);
	return { array, view };
}

function concat(...arrays) {
	const result = new Uint8Array(arrays.reduce((length, array) => length + array.length, 0));
	let offset = 0;
	for (const array of arrays) {
		result.set(array, offset);
		offset += array.length;
	}
	return result;
}
