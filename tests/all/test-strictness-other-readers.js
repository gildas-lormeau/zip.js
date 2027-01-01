/* global TextEncoder */

import * as zip from "../zip-lib.js";

const TEXT = "content of the file";
const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
const ZIP64_LOCATOR_LENGTH = 20;
const MAX_16_BITS = 0xFFFF;
const MAX_32_BITS = 0xFFFFFFFF;
const UTF8_FLAG = 0x800;

export { test };

// Each archive below is read by zip.js like any other one, whereas at least one other tool (Python, Java, unzip,
// 7-Zip, bsdtar) lists other entries, lists none, or returns a file instead of a directory: strict mode must
// reject it, and the other levels must read it and deposit the matching warning.
async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		await checkComments();
		await checkDirectories();
		await checkUnicodePaths();
		await checkDisks();
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkComments() {
	const emptyRecord = new Uint8Array(END_OF_CENTRAL_DIR_LENGTH);
	emptyRecord.set([0x50, 0x4b, 0x05, 0x06]);
	const { WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY, WARNING_TRUNCATED_COMMENT } = zip;
	await expectAmbiguous("empty record", buildArchive({ comment: emptyRecord }), WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY);
	// Python selects the last record even when its own comment does not reach the end of the file
	await expectAmbiguous("empty record and text", buildArchive({ comment: concat(emptyRecord, encode("text")) }), WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY);
	// too short to hold a record
	await expectAccepted("signature only", buildArchive({ comment: encode("PK\x05\x06 in a comment") }));
	await expectAccepted("comment", buildArchive({ comment: encode("comment") }));
	await expectAmbiguous("truncated comment", buildArchive({ commentLength: 5 }), WARNING_TRUNCATED_COMMENT);
	await expectAmbiguous("truncated comment", buildArchive({ comment: encode("text"), commentLength: 5 }), WARNING_TRUNCATED_COMMENT);
}

async function checkDirectories() {
	const { WARNING_DIRECTORY_WITH_DATA } = zip;
	const directory = { directory: true };
	await expectAmbiguous("MS-DOS attribute", buildArchive({ externalFileAttributes: 0x10 }), WARNING_DIRECTORY_WITH_DATA, directory);
	await expectAmbiguous("Unix mode", buildArchive({ versionMadeBy: 0x314, externalFileAttributes: 0x41ed0000 }), WARNING_DIRECTORY_WITH_DATA, directory);
	// Java reads the data whatever the uncompressed size is
	await expectAmbiguous("no uncompressed size", buildArchive({ externalFileAttributes: 0x10, uncompressedSize: 0 }), WARNING_DIRECTORY_WITH_DATA, directory);
	// the MS-DOS attribute is ignored on an entry made on Unix
	await expectAccepted("ignored attribute", buildArchive({ versionMadeBy: 0x314, externalFileAttributes: 0x81a40010 }));
	// all the tools read a name ending with a slash as a directory
	await expectAccepted("trailing slash", buildArchive({ filename: "dir/", externalFileAttributes: 0x10 }), { filename: "dir/", directory: true });
	await expectAccepted("no data", buildArchive({ text: "", externalFileAttributes: 0x10 }), directory);
}

async function checkUnicodePaths() {
	const { WARNING_MISMATCHED_UNICODE_PATH } = zip;
	const filename = "file.txt";
	await expectAmbiguous("other name", buildArchive({ bitFlag: UTF8_FLAG, extraField: unicodePath(filename, "other.txt") }), WARNING_MISMATCHED_UNICODE_PATH);
	await expectAccepted("same name", buildArchive({ bitFlag: UTF8_FLAG, extraField: unicodePath(filename, filename) }));
	// the field is obsolete when its CRC does not match the name, and no tool uses it
	await expectAccepted("obsolete field", buildArchive({ bitFlag: UTF8_FLAG, extraField: unicodePath("previous.txt", "other.txt") }));
	// without the UTF-8 flag, the field is the way to store a Unicode name
	await expectAccepted("no flag", buildArchive({ extraField: unicodePath(filename, "other.txt") }), { filename: "other.txt" });
}

async function checkDisks() {
	const reason = zip.WARNING_MISMATCHED_DISK_NUMBERS;
	for (const saturated of [false, true]) {
		const name = saturated ? "zip64, " : "redundant zip64, ";
		await expectAccepted(name + "valid", buildArchive({ zip64: { saturated } }));
		await expectAmbiguous(name + "locator disk", buildArchive({ zip64: { saturated, locatorDisk: 1 } }), reason);
		await expectAmbiguous(name + "total disks", buildArchive({ zip64: { saturated, totalDisks: 2 } }), reason);
		await expectAmbiguous(name + "entries on the disk", buildArchive({ zip64: { saturated, diskFilesLength: 0 } }), reason);
		// the counts differ in the archives whose central directory is encrypted, which the extensible data describes
		await expectAmbiguous(name + "entries on the disk and extensible data", buildArchive({ zip64: { saturated, diskFilesLength: 0, extensibleData: new Uint8Array(28) } }),
			[reason, zip.WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA]);
	}
	// Windows is known to write 0 disks in the archives that need zip64
	await expectAccepted("zip64, no disk", buildArchive({ zip64: { saturated: true, totalDisks: 0 } }));
	await expectAmbiguous("redundant zip64, no disk", buildArchive({ zip64: { totalDisks: 0 } }), reason);
	await expectAmbiguous("directory disk", buildArchive({ directoryDisk: 1 }), reason);
	for (const diskFilesLength of [0, 2, MAX_16_BITS]) {
		await expectAmbiguous("entries on the disk", buildArchive({ diskFilesLength }), reason);
	}
}

async function expectAccepted(name, array, expected = {}) {
	for (const strictness of ["strict", "balanced", "tolerant"]) {
		const { entries, warnings } = await read(array, strictness);
		checkEntry(name, strictness, entries, expected);
		if (warnings.length) {
			throw new Error(name + " (" + strictness + "): unexpected warning " + JSON.stringify(warnings));
		}
	}
}

async function expectAmbiguous(name, array, expectedReasons, expected = {}) {
	const [expectedReason, ...otherReasons] = [].concat(expectedReasons);
	let error;
	try {
		await read(array, "strict");
	} catch (caughtError) {
		error = caughtError;
	}
	if (!error || error.message != zip.ERR_AMBIGUOUS_ARCHIVE || error.reason != expectedReason) {
		throw new Error(name + ": expected " + expectedReason + ", got " + (error && (error.reason || error.message)));
	}
	for (const strictness of ["balanced", "tolerant"]) {
		const { entries, warnings } = await read(array, strictness);
		checkEntry(name, strictness, entries, expected);
		if (warnings.map(({ reason }) => reason).sort().join() != [expectedReason, ...otherReasons].sort().join()) {
			throw new Error(name + " (" + strictness + "): expected a warning, got " + JSON.stringify(warnings));
		}
	}
}

function checkEntry(name, strictness, entries, { filename = "file.txt", directory = false }) {
	if (entries.length != 1 || entries[0].filename != filename || entries[0].directory != directory) {
		throw new Error(name + " (" + strictness + "): unexpected entries " + JSON.stringify(entries.map(entry => [entry.filename, entry.directory])));
	}
}

async function read(array, strictness) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), { strictness });
	try {
		const entries = await zipReader.getEntries();
		return { entries, warnings: zipReader.warnings };
	} finally {
		await zipReader.close();
	}
}

// builds an archive holding one stored entry
function buildArchive({ filename = "file.txt", text = TEXT, uncompressedSize = text.length, bitFlag = 0, versionMadeBy = 20, externalFileAttributes = 0,
	extraField = new Uint8Array(0), comment = new Uint8Array(0), commentLength = comment.length, directoryDisk = 0, diskFilesLength = 1, zip64 }) {
	const rawFilename = encode(filename);
	const data = encode(text);
	const commonHeader = concat(uint16(20), uint16(bitFlag), uint16(0), uint32(0x5A215A21), uint32(crc32(data)),
		uint32(data.length), uint32(uncompressedSize), uint16(rawFilename.length), uint16(extraField.length));
	const localData = concat(uint32(0x04034b50), commonHeader, rawFilename, extraField, data);
	const directory = concat(uint32(0x02014b50), uint16(versionMadeBy), commonHeader, uint16(0), uint16(0), uint16(0),
		uint32(externalFileAttributes), uint32(0), rawFilename, extraField);
	let zip64Records = new Uint8Array(0);
	if (zip64) {
		const { locatorDisk = 0, totalDisks = 1, diskFilesLength: zip64DiskFilesLength = 1, extensibleData = new Uint8Array(0) } = zip64;
		zip64Records = concat(uint32(0x06064b50), uint64(ZIP64_END_OF_CENTRAL_DIR_LENGTH - 12 + extensibleData.length), uint16(45), uint16(45), uint32(0), uint32(0),
			uint64(zip64DiskFilesLength), uint64(1), uint64(directory.length), uint64(localData.length), extensibleData,
			uint32(0x07064b50), uint32(locatorDisk), uint64(localData.length + directory.length), uint32(totalDisks));
		if (zip64Records.length != ZIP64_END_OF_CENTRAL_DIR_LENGTH + extensibleData.length + ZIP64_LOCATOR_LENGTH) {
			throw new Error("invalid zip64 records");
		}
	}
	const saturated = zip64 && zip64.saturated;
	return concat(localData, directory, zip64Records, uint32(0x06054b50), uint16(0), uint16(directoryDisk),
		uint16(saturated ? MAX_16_BITS : diskFilesLength), uint16(saturated ? MAX_16_BITS : 1),
		uint32(saturated ? MAX_32_BITS : directory.length), uint32(saturated ? MAX_32_BITS : localData.length), uint16(commentLength), comment);
}

function unicodePath(filename, unicodeFilename) {
	const rawUnicodeFilename = encode(unicodeFilename);
	return concat(uint16(0x7075), uint16(5 + rawUnicodeFilename.length), new Uint8Array([1]), uint32(crc32(encode(filename))), rawUnicodeFilename);
}

function encode(text) {
	return new TextEncoder().encode(text);
}

function uint16(value) {
	return littleEndian(value, 2);
}

function uint32(value) {
	return littleEndian(value, 4);
}

function uint64(value) {
	return littleEndian(value, 8);
}

function littleEndian(value, length) {
	const array = new Uint8Array(length);
	for (let index = 0; index < length; index++) {
		array[index] = value % 256;
		value = Math.floor(value / 256);
	}
	return array;
}

function crc32(array) {
	let crc = MAX_32_BITS;
	for (const byteValue of array) {
		crc ^= byteValue;
		for (let bit = 0; bit < 8; bit++) {
			crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
		}
	}
	return (crc ^ MAX_32_BITS) >>> 0;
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
