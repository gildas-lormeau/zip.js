/* global TextEncoder */

import * as zip from "../zip-lib.js";

const CONTENTS = [["first.txt", "first content"], ["directory/second.txt", "second content"]];
const COMMENT = new TextEncoder().encode("archive comment");
const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_RECORDS_LENGTH = 76;
const ZIP64_LOCATOR_LENGTH = 20;

export { test };

// Info-ZIP writes the zip64 end of central directory record as soon as one entry is zip64, e.g. when it
// reads from a pipe, and stores the real values in the end of central directory record when they fit
async function test() {
	zip.configure({ useWebWorkers: false });
	const array = await buildZip();
	for (const strictness of ["strict", "balanced", "tolerant"]) {
		assertWarnings(await readEntries(array, { strictness }), []);
		assertWarnings(await readEntries(await buildZip(COMMENT), { strictness }), []);
	}
	const prependedArray = new Uint8Array(array.length + 100);
	prependedArray.set(array, 100);
	assertWarnings(await readEntries(prependedArray), [zip.WARNING_PREPENDED_DATA]);
	await assertAmbiguous(prependedArray, zip.WARNING_PREPENDED_DATA);

	for (const { name, offset, setValue } of [
		{ name: "disk number", offset: 16, setValue: (view, offset) => view.setUint32(offset, 1, true) },
		{
			name: "entry count", offset: 32, setValue: (view, offset) => {
				view.setBigUint64(offset - 8, 1n, true);
				view.setBigUint64(offset, 1n, true);
			}
		},
		{ name: "directory size", offset: 40, setValue: (view, offset) => view.setBigUint64(offset, 46n, true) },
		{ name: "directory offset", offset: 48, setValue: (view, offset) => view.setBigUint64(offset, 0n, true) }
	]) {
		const forgedArray = array.slice();
		setValue(new DataView(forgedArray.buffer), array.length - END_OF_CENTRAL_DIR_LENGTH - ZIP64_RECORDS_LENGTH + offset);
		await assertAmbiguous(forgedArray, zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY, name);
		assertWarnings(await readEntries(forgedArray), [zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY], name);
	}

	// The offset of the locator is wrong and no prepended data explains the difference
	for (const delta of [-10, 10]) {
		const forgedArray = array.slice();
		const offset = array.length - END_OF_CENTRAL_DIR_LENGTH - ZIP64_LOCATOR_LENGTH + 8;
		const view = new DataView(forgedArray.buffer);
		view.setBigUint64(offset, view.getBigUint64(offset, true) + BigInt(delta), true);
		await assertAmbiguous(forgedArray, zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY, "locator offset");
		assertWarnings(await readEntries(forgedArray), [zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY], "locator offset");
	}

	// A tool which does not know zip64 adjusted the offsets to the prepended data, except in the zip64 records
	const adjustedArray = prependedArray.slice();
	adjustOffsets(adjustedArray, 100);
	await assertAmbiguous(adjustedArray, zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY, "adjusted offsets");
	const adjustedReasons = new Set((await readEntries(adjustedArray)).map(({ reason }) => reason));
	if (!adjustedReasons.has(zip.WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY) || !adjustedReasons.has(zip.WARNING_PREPENDED_DATA)) {
		throw new Error("unexpected warnings (adjusted offsets): " + Array.from(adjustedReasons).join());
	}
	await zip.terminateWorkers();
}

function adjustOffsets(array, delta) {
	const view = new DataView(array.buffer);
	const recordOffset = array.length - END_OF_CENTRAL_DIR_LENGTH;
	let offset = view.getUint32(recordOffset + 16, true) + delta;
	view.setUint32(recordOffset + 16, offset, true);
	for (let indexEntry = 0; indexEntry < CONTENTS.length; indexEntry++) {
		const filenameLength = view.getUint16(offset + 28, true);
		const extraFieldLength = view.getUint16(offset + 30, true);
		if (view.getUint32(offset + 42, true) == 0xffffffff) {
			const extraFieldOffset = offset + 46 + filenameLength;
			let fieldOffset = extraFieldOffset;
			while (view.getUint16(fieldOffset, true) != 1) {
				fieldOffset += 4 + view.getUint16(fieldOffset + 2, true);
			}
			const valueOffset = fieldOffset + 4 + view.getUint16(fieldOffset + 2, true) - 8;
			view.setBigUint64(valueOffset, view.getBigUint64(valueOffset, true) + BigInt(delta), true);
		} else {
			view.setUint32(offset + 42, view.getUint32(offset + 42, true) + delta, true);
		}
		offset += 46 + filenameLength + extraFieldLength + view.getUint16(offset + 32, true);
	}
}

async function buildZip(comment) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { zip64: true });
	for (const [filename, content] of CONTENTS) {
		await zipWriter.add(filename, new zip.TextReader(content));
	}
	const array = await zipWriter.close(comment);
	const view = new DataView(array.buffer, array.byteOffset, array.byteLength);
	const recordOffset = array.length - END_OF_CENTRAL_DIR_LENGTH - (comment ? comment.length : 0);
	const zip64RecordOffset = recordOffset - ZIP64_RECORDS_LENGTH;
	view.setUint16(recordOffset + 4, 0, true);
	view.setUint16(recordOffset + 6, 0, true);
	view.setUint16(recordOffset + 8, CONTENTS.length, true);
	view.setUint16(recordOffset + 10, CONTENTS.length, true);
	view.setUint32(recordOffset + 12, Number(view.getBigUint64(zip64RecordOffset + 40, true)), true);
	view.setUint32(recordOffset + 16, Number(view.getBigUint64(zip64RecordOffset + 48, true)), true);
	return array;
}

async function readEntries(array, options) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), options);
	const entries = await zipReader.getEntries();
	if (entries.length != CONTENTS.length) {
		throw new Error("unexpected number of entries: " + entries.length);
	}
	for (let indexEntry = 0; indexEntry < entries.length; indexEntry++) {
		const [filename, content] = CONTENTS[indexEntry];
		const entry = entries[indexEntry];
		if (entry.filename != filename || await entry.getData(new zip.TextWriter()) != content) {
			throw new Error("unexpected entry: " + entry.filename);
		}
	}
	await zipReader.close();
	return zipReader.warnings;
}

function assertWarnings(warnings, expectedReasons, name = "archive") {
	const reasons = warnings.map(({ reason }) => reason);
	if (reasons.join() != expectedReasons.join()) {
		throw new Error("unexpected warnings (" + name + "): " + reasons.join());
	}
}

async function assertAmbiguous(array, expectedReason, name = "archive") {
	try {
		await readEntries(array, { strictness: "strict" });
	} catch (error) {
		if (error.message != zip.ERR_AMBIGUOUS_ARCHIVE || error.reason != expectedReason) {
			throw error;
		}
		return;
	}
	throw new Error("the " + name + " should be rejected in strict mode");
}
