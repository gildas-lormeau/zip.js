/* global TextEncoder */

import * as zip from "../zip-lib.js";

const TEXT = "content of the file";
const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
const ZIP64_LOCATOR_LENGTH = 20;
const MAX_16_BITS = 0xFFFF;
const MAX_32_BITS = 0xFFFFFFFF;
const UTF8_FLAG = 0x800;
const DATA_DESCRIPTOR_FLAG = 0x08;

export { test };

// Each archive below is read by zip.js like any other one, whereas at least one other tool (Python, Java, unzip,
// 7-Zip, bsdtar) lists other entries, lists none, or returns a file instead of a directory: strict mode must
// reject it, and the other levels must read it and deposit the matching warning.
async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		await checkComments();
		await checkDirectories();
		await checkLocalHeaders();
		await checkLocalSizes();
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

// bsdtar reads the local headers. The ones of the files are checked when their data is read, and the directories
// have no data to read.
async function checkLocalHeaders() {
	const reason = zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME;
	const expected = { filename: "dir/", directory: true };
	const directory = { filename: "dir/", text: "" };
	const otherDirectory = buildArchive({ ...directory, localFilename: "file.txt" });
	await expectAccepted("directory", buildArchive(directory), expected);
	await expectAccepted("longer local extra field", buildArchive({ ...directory, localExtraField: concat(uint16(0x9999), uint16(500), new Uint8Array(500)) }), expected);
	await expectRejected("local name of a directory", otherDirectory, reason);
	await expectRejected("local data of a directory", buildArchive({ ...directory, localText: TEXT }), zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES);
	await expectRejected("local unicode path of a directory", buildArchive({ ...directory, localExtraField: unicodePath("dir/", "other.txt") }), reason);
	for (const options of [{ strictness: "strict", checkLocalDirectory: false }, { strictness: "balanced" }, { strictness: "tolerant" }]) {
		const { entries, warnings } = await read(otherDirectory, options);
		checkEntry("unchecked directory", JSON.stringify(options), entries, expected);
		if (warnings.length) {
			throw new Error("unexpected warning " + JSON.stringify(warnings));
		}
	}
	const readsLength = await countReads(buildArchive(directory), { strictness: "strict" });
	const uncheckedReadsLength = await countReads(buildArchive(directory), { strictness: "strict", checkLocalDirectory: false });
	if (readsLength != uncheckedReadsLength + 1) {
		throw new Error("the check of a directory should cost one read: " + readsLength + ", " + uncheckedReadsLength);
	}
}

// unzip and 7-Zip use the sizes of the local header, and bsdtar uses them even when they are supposed to follow the data
async function checkLocalSizes() {
	const reason = zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES;
	const noValues = { crc32: 0, compressedSize: 0, uncompressedSize: 0 };
	const data = encode(TEXT);
	const values = { crc32: crc32(data), compressedSize: data.length, uncompressedSize: data.length };
	const dataDescriptor = concat(uint32(0x08074b50), uint32(values.crc32), uint32(data.length), uint32(data.length));
	const described = { bitFlag: DATA_DESCRIPTOR_FLAG, dataDescriptor };
	const cases = [
		["same values", {}, true],
		["no values", { localValues: noValues }, false],
		["data descriptor, no values", { ...described, localValues: noValues }, true],
		["data descriptor, same values", described, true],
		["data descriptor, only the uncompressed size", { ...described, localValues: { ...noValues, uncompressedSize: data.length } }, true]
	];
	for (const name of Object.keys(values)) {
		cases.push(["data descriptor, other " + name, { ...described, localValues: { ...values, [name]: values[name] - 1 } }, false]);
		cases.push(["data descriptor, only another " + name, { ...described, localValues: { ...noValues, [name]: values[name] - 1 } }, false]);
	}
	// zip.js reads an empty file
	cases.push(["data descriptor, empty file", { ...described, text: "", localText: TEXT, dataDescriptor: new Uint8Array(0) }, false]);
	for (const [name, options, accepted] of cases) {
		const array = buildArchive(options);
		if (!accepted) {
			await expectRejected(name, array, reason, true);
		}
		for (const readerOptions of [{ strictness: "strict" }, { strictness: "balanced" }, { strictness: "tolerant" }, { strictness: "strict", checkLocalDirectory: false }]) {
			if (accepted || readerOptions.strictness != "strict" || readerOptions.checkLocalDirectory === false) {
				const { entries: [entry] } = await read(array, readerOptions);
				const text = await entry.getData(new zip.TextWriter());
				const reasons = entry.warnings.map(({ reason }) => reason).join();
				if (text != (options.text === undefined ? TEXT : options.text) || reasons != (accepted ? "" : reason)) {
					throw new Error(name + " " + JSON.stringify(readerOptions) + ": got " + JSON.stringify(text) + " and the warnings " + reasons);
				}
			}
		}
	}
}

async function countReads(array, options) {
	const reader = new zip.Uint8ArrayReader(array);
	const { readUint8Array } = reader;
	let readsLength = 0;
	reader.readUint8Array = function (...args) {
		readsLength++;
		return readUint8Array.apply(this, args);
	};
	const zipReader = new zip.ZipReader(reader, options);
	await zipReader.getEntries();
	await zipReader.close();
	return readsLength;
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
	await expectAccepted("repeated field", buildArchive({ extraField: concat(unicodePath(filename, "other.txt"), unicodePath(filename, "other.txt")) }), { filename: "other.txt" });
	// the readers do not use the same field
	const otherFields = concat(unicodePath(filename, "first.txt"), unicodePath(filename, "last.txt"));
	await expectAmbiguous("two names", buildArchive({ extraField: otherFields }), WARNING_MISMATCHED_UNICODE_PATH, { filename: "last.txt" });
	// zip.js does not use a field of an unknown version, but bsdtar does
	const unknownField = unicodePath(filename, "last.txt");
	unknownField[4] = 2;
	await expectAmbiguous("only an unknown version", buildArchive({ extraField: unknownField }), WARNING_MISMATCHED_UNICODE_PATH);
	await expectAmbiguous("unknown version", buildArchive({ extraField: concat(unicodePath(filename, "first.txt"), unknownField) }), WARNING_MISMATCHED_UNICODE_PATH);
	await expectRejected("local field", buildArchive({ localExtraField: unicodePath(filename, "other.txt") }), zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME, true);
	await expectRejected("local flagged field", buildArchive({ bitFlag: UTF8_FLAG, localExtraField: unicodePath(filename, "other.txt") }), zip.WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME, true);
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
	// WinRAR uses the last zip64 record that it finds, wherever it is
	const zip64Reason = zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY;
	const signature = uint32(0x06064b50);
	const otherRecord = concat(signature, new Uint8Array(ZIP64_END_OF_CENTRAL_DIR_LENGTH - 4));
	for (const saturated of [false, true]) {
		for (const extensibleData of [otherRecord, concat(new Uint8Array(3), otherRecord, new Uint8Array(40))]) {
			await expectAmbiguous("record in the extensible data", buildArchive({ zip64: { saturated, extensibleData } }), [zip64Reason, zip.WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA]);
		}
		await expectAmbiguous("record in the comment", buildArchive({ comment: concat(encode("text"), otherRecord), zip64: { saturated } }), zip64Reason);
		// the first bytes of the signature are the length of the comment
		const comment = new Uint8Array(0x4b50);
		comment.set(signature.subarray(2));
		await expectAmbiguous("signature across the comment length", buildArchive({ comment, zip64: { saturated } }), zip64Reason);
	}
	await expectAccepted("comment without zip64", buildArchive({ comment: concat(encode("text"), otherRecord) }));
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
		const { entries, warnings } = await read(array, { strictness });
		checkEntry(name, strictness, entries, expected);
		if (warnings.length) {
			throw new Error(name + " (" + strictness + "): unexpected warning " + JSON.stringify(warnings));
		}
	}
}

async function expectRejected(name, array, expectedReason, readData) {
	let error;
	try {
		const { entries } = await read(array, { strictness: "strict" });
		if (readData) {
			await entries[0].getData(new zip.Uint8ArrayWriter());
		}
	} catch (caughtError) {
		error = caughtError;
	}
	if (!error || error.message != zip.ERR_AMBIGUOUS_ARCHIVE || error.reason != expectedReason) {
		throw new Error(name + ": expected " + expectedReason + ", got " + (error && (error.reason || error.message)));
	}
}

async function expectAmbiguous(name, array, expectedReasons, expected = {}) {
	const [expectedReason, ...otherReasons] = [].concat(expectedReasons);
	await expectRejected(name, array, expectedReason);
	for (const strictness of ["balanced", "tolerant"]) {
		const { entries, warnings } = await read(array, { strictness });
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

async function read(array, options) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), options);
	try {
		const entries = await zipReader.getEntries();
		return { entries, warnings: zipReader.warnings };
	} finally {
		await zipReader.close();
	}
}

// builds an archive holding one stored entry
function buildArchive({ filename = "file.txt", text = TEXT, uncompressedSize = text.length, bitFlag = 0, versionMadeBy = 20, externalFileAttributes = 0,
	extraField = new Uint8Array(0), localFilename = filename, localText = text, localExtraField = extraField, localValues, dataDescriptor = new Uint8Array(0),
	comment = new Uint8Array(0), commentLength = comment.length, directoryDisk = 0, diskFilesLength = 1, zip64 }) {
	const rawFilename = encode(filename);
	const data = encode(text);
	const rawLocalFilename = encode(localFilename);
	const localFileData = encode(localText);
	const getCommonHeader = (data, uncompressedSize, rawFilename, extraField, values = { crc32: crc32(data), compressedSize: data.length, uncompressedSize }) =>
		concat(uint16(20), uint16(bitFlag), uint16(0), uint32(0x5A215A21), uint32(values.crc32), uint32(values.compressedSize), uint32(values.uncompressedSize),
			uint16(rawFilename.length), uint16(extraField.length));
	const localData = concat(uint32(0x04034b50), getCommonHeader(localFileData, localText == text ? uncompressedSize : localText.length, rawLocalFilename, localExtraField, localValues),
		rawLocalFilename, localExtraField, localFileData, dataDescriptor);
	const directory = concat(uint32(0x02014b50), uint16(versionMadeBy), getCommonHeader(data, uncompressedSize, rawFilename, extraField), uint16(0), uint16(0), uint16(0),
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
