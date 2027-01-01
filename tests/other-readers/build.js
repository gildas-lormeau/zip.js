// Builds zip files from a model of their records. Every field can be set to a wrong value, the positions and the
// lengths are computed only for the fields that are left unset.

import { crc32, deflateRawSync } from "node:zlib";

const LOCAL_FILE_HEADER_SIGNATURE = 0x04034b50;
const CENTRAL_FILE_HEADER_SIGNATURE = 0x02014b50;
const END_OF_CENTRAL_DIR_SIGNATURE = 0x06054b50;
const ZIP64_END_OF_CENTRAL_DIR_SIGNATURE = 0x06064b50;
const ZIP64_LOCATOR_SIGNATURE = 0x07064b50;
const DATA_DESCRIPTOR_SIGNATURE = 0x08074b50;
const CENTRAL_FILE_HEADER_LENGTH = 46;
const CENTRAL_FILE_HEADER_OFFSET_FIELD = 42;
const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_END_OF_CENTRAL_DIR_LENGTH = 56;
const ZIP64_END_OF_CENTRAL_DIR_LEADING_LENGTH = 12;
const UTF8_FLAG = 0x800;
const DOS_DATE = 0x5A215A21;
const EMPTY_ARRAY = new Uint8Array(0);

export {
	build,
	createModel,
	createEntry,
	createHiddenRecords,
	insertHiddenArchive,
	concat,
	encode,
	crc32,
	uint16,
	uint32,
	uint64,
	DATA_DESCRIPTOR_SIGNATURE,
	END_OF_CENTRAL_DIR_SIGNATURE,
	ZIP64_LOCATOR_SIGNATURE,
	CENTRAL_FILE_HEADER_LENGTH,
	END_OF_CENTRAL_DIR_LENGTH
};

function createModel(entries = [
	createEntry("a.txt", "first file first file first file", 8),
	createEntry("b.txt", "second file")
]) {
	return {
		entries,
		// indexes of the entries listed in the central directory
		listed: entries.map((_, index) => index),
		prepended: EMPTY_ARRAY,
		beforeDirectory: EMPTY_ARRAY,
		afterDirectory: EMPTY_ARRAY,
		zip64: undefined,
		locator: {},
		beforeLocator: EMPTY_ARRAY,
		afterLocator: EMPTY_ARRAY,
		end: {},
		comment: EMPTY_ARRAY,
		appended: EMPTY_ARRAY
	};
}

function createEntry(filename, text, compressionMethod = 0) {
	const content = encode(text);
	const data = compressionMethod ? new Uint8Array(deflateRawSync(content)) : content;
	const fields = {
		version: 20,
		bitFlag: UTF8_FLAG,
		compressionMethod,
		date: DOS_DATE,
		crc32: crc32(content),
		compressedSize: data.length,
		uncompressedSize: content.length,
		filename: encode(filename)
	};
	return {
		data,
		before: EMPTY_ARRAY,
		dataDescriptor: EMPTY_ARRAY,
		local: { ...fields, extraField: [] },
		central: { ...fields, extraField: [], versionMadeBy: 20, comment: EMPTY_ARRAY, diskNumber: 0, internalAttributes: 0, externalAttributes: 0, offset: undefined }
	};
}

// The bytes inserted between the records are arrays, or functions receiving their position and the positions of the
// hidden archive, see insertHiddenArchive()
function build(model) {
	const parts = [];
	const hidden = {};
	let position = 0;
	const append = part => {
		const array = resolve(part, position, hidden);
		parts.push(array);
		position += array.length;
	};
	append(model.prepended);
	const offsets = model.entries.map(({ before, local, data, dataDescriptor }) => {
		append(before);
		const offset = position;
		const extraField = getExtraField(local.extraField, offset);
		append(concat(uint32(LOCAL_FILE_HEADER_SIGNATURE), getCommonHeader(local, extraField), local.filename, extraField, data, dataDescriptor));
		return offset;
	});
	append(model.beforeDirectory);
	const directoryOffset = position;
	hidden.visibleDirectoryOffset = directoryOffset;
	for (const index of model.listed) {
		const { central } = model.entries[index];
		const extraField = getExtraField(central.extraField, offsets[index]);
		const comment = resolve(central.comment, position + CENTRAL_FILE_HEADER_LENGTH + central.filename.length + extraField.length, hidden);
		append(concat(uint32(CENTRAL_FILE_HEADER_SIGNATURE), uint16(central.versionMadeBy), getCommonHeader(central, extraField),
			uint16(comment.length), uint16(central.diskNumber), uint16(central.internalAttributes), uint32(central.externalAttributes),
			uint32(central.offset ?? offsets[index]), central.filename, extraField, comment));
	}
	const directoryLength = position - directoryOffset;
	const filesLength = model.listed.length;
	append(model.afterDirectory);
	if (model.zip64) {
		const recordOffset = position;
		const extensibleData = resolve(model.zip64.extensibleData || EMPTY_ARRAY, position + ZIP64_END_OF_CENTRAL_DIR_LENGTH, hidden);
		append(concat(getZip64EndOfDirectory({ directoryLength, directoryOffset, filesLength, diskFilesLength: filesLength, extensibleDataLength: extensibleData.length, ...model.zip64 }), extensibleData));
		append(model.beforeLocator);
		const offset = model.locator.hidden && hidden.recordOffset !== undefined ? hidden.recordOffset : recordOffset;
		append(getZip64Locator({ offset, ...model.locator }));
		append(model.afterLocator);
	}
	const comment = resolve(model.comment, position + END_OF_CENTRAL_DIR_LENGTH, hidden);
	append(concat(getEndOfDirectory({ directoryLength, directoryOffset, filesLength, diskFilesLength: filesLength, commentLength: comment.length, ...model.end }), comment));
	append(model.appended);
	return concat(...parts);
}

function resolve(part, position, hidden) {
	return typeof part == "function" ? part(position, hidden) : part;
}

function getCommonHeader({ version, bitFlag, compressionMethod, date, crc32, compressedSize, uncompressedSize, filename }, extraField) {
	return concat(uint16(version), uint16(bitFlag), uint16(compressionMethod), uint32(date), uint32(crc32),
		uint32(compressedSize), uint32(uncompressedSize), uint16(filename.length), uint16(extraField.length));
}

function getExtraField(fields, entryOffset) {
	return concat(...fields.map(({ type, data, length }) => {
		const array = typeof data == "function" ? data(entryOffset) : data;
		return concat(uint16(type), uint16(length ?? array.length), array);
	}));
}

function getZip64EndOfDirectory({ extensibleDataLength = 0, length = ZIP64_END_OF_CENTRAL_DIR_LENGTH - ZIP64_END_OF_CENTRAL_DIR_LEADING_LENGTH + extensibleDataLength,
	version = 45, diskNumber = 0, directoryDiskNumber = 0, diskFilesLength, filesLength, directoryLength, directoryOffset }) {
	return concat(uint32(ZIP64_END_OF_CENTRAL_DIR_SIGNATURE), uint64(length), uint16(45), uint16(version), uint32(diskNumber), uint32(directoryDiskNumber),
		uint64(diskFilesLength), uint64(filesLength), uint64(directoryLength), uint64(directoryOffset));
}

function getZip64Locator({ diskNumber = 0, offset, disksLength = 1 }) {
	return concat(uint32(ZIP64_LOCATOR_SIGNATURE), uint32(diskNumber), uint64(offset), uint32(disksLength));
}

function getEndOfDirectory({ diskNumber = 0, directoryDiskNumber = 0, diskFilesLength, filesLength, directoryLength, directoryOffset, commentLength = 0 }) {
	return concat(uint32(END_OF_CENTRAL_DIR_SIGNATURE), uint16(diskNumber), uint16(directoryDiskNumber), uint16(diskFilesLength), uint16(filesLength),
		uint32(directoryLength), uint32(directoryOffset), uint16(commentLength));
}

// Inserts the local headers, the central directory and the Zip64 record of a second archive, and stores their
// positions in `hidden`. The central directory has the same size as the one of the visible archive, because some
// readers find it by going back from the end of the file.
function insertHiddenArchive(position, hidden) {
	const model = createModel([
		createEntry("c.txt", "FIRST FILE FIRST FILE FIRST FILE", 8),
		createEntry("d.txt", "SECOND FILE")
	]);
	const array = build(model);
	const { visibleDirectoryOffset } = getPositions(array);
	const directory = moveEntries(array.slice(visibleDirectoryOffset, -END_OF_CENTRAL_DIR_LENGTH), position);
	hidden.directory = directory;
	hidden.directoryOffset = position + visibleDirectoryOffset;
	hidden.recordOffset = hidden.directoryOffset + directory.length;
	return concat(array.subarray(0, visibleDirectoryOffset), directory, getHiddenZip64EndOfDirectory(hidden.directoryOffset, directory));
}

function getPositions(array) {
	const view = new DataView(array.buffer, array.byteOffset, array.length);
	return { visibleDirectoryOffset: view.getUint32(array.length - 6, true) };
}

function moveEntries(directory, delta) {
	const movedDirectory = directory.slice();
	const view = new DataView(movedDirectory.buffer);
	let offset = 0;
	while (offset < movedDirectory.length) {
		const fieldOffset = offset + CENTRAL_FILE_HEADER_OFFSET_FIELD;
		view.setUint32(fieldOffset, view.getUint32(fieldOffset, true) + delta, true);
		offset += CENTRAL_FILE_HEADER_LENGTH + view.getUint16(offset + 28, true);
	}
	return movedDirectory;
}

function getHiddenZip64EndOfDirectory(directoryOffset, directory) {
	return getZip64EndOfDirectory({ diskFilesLength: 2, filesLength: 2, directoryLength: directory.length, directoryOffset });
}

// Returns records pointing to the archive inserted by insertHiddenArchive(), or nothing if it was replaced
function createHiddenRecords({ directory, zip64, locator, end, moved }) {
	return (position, hidden) => {
		if (!hidden.directory) {
			return EMPTY_ARRAY;
		}
		const parts = [];
		let directoryOffset = hidden.directoryOffset;
		if (directory) {
			directoryOffset = position;
			// the readers that go back from the end of the file shift the offsets of the entries by the same distance
			parts.push(moved ? moveEntries(hidden.directory, hidden.visibleDirectoryOffset - position) : hidden.directory);
			position += hidden.directory.length;
		}
		if (zip64) {
			parts.push(getHiddenZip64EndOfDirectory(directoryOffset, hidden.directory));
		}
		if (locator) {
			parts.push(getZip64Locator({ offset: position }));
		}
		if (end) {
			parts.push(getEndOfDirectory({ diskFilesLength: 2, filesLength: 2, directoryLength: hidden.directory.length, directoryOffset }));
		}
		return concat(...parts);
	};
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

function concat(...arrays) {
	const result = new Uint8Array(arrays.reduce((length, array) => length + array.length, 0));
	let offset = 0;
	for (const array of arrays) {
		result.set(array, offset);
		offset += array.length;
	}
	return result;
}
