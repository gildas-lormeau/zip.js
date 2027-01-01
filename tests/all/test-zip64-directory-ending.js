// The bytes preceding the end of central directory record are the ones of the last entry. When they look
// like a Zip64 locator, other tools read them as such, so the real Zip64 records must be written after them.

import * as zip from "../zip-lib.js";

const END_OF_CENTRAL_DIR_LENGTH = 22;
const ZIP64_LOCATOR_LENGTH = 20;
const ZIP64_RECORD_LENGTH = 56;
const FILENAMES = ["a.txt", "b.txt"];

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const ending = getMisleadingEnding();
		const comment = String.fromCharCode(...ending);
		const extraField = new Map([[0x9999, ending]]);
		for (const options of [{ comment }, { extraField }]) {
			const data = await createZipFile(options);
			await checkZipFile(data, true);
			await checkCopies(data);
		}
		await checkZipFile(await createZipFile({ comment: "comment" }), false);
		await checkZipFile(await createZipFile({ comment }, { extraEntry: true }), false);
		await checkExportedSize(comment);
		await checkDisabledZip64(comment);
		await checkRemovedEntries(ending);
	} finally {
		await zip.terminateWorkers();
	}
}

function getMisleadingEnding() {
	const array = new Uint8Array(ZIP64_RECORD_LENGTH + ZIP64_LOCATOR_LENGTH);
	const view = new DataView(array.buffer);
	view.setUint32(0, 0x06064b50, true);
	view.setUint32(4, 44, true);
	view.setUint32(ZIP64_RECORD_LENGTH, 0x07064b50, true);
	view.setUint32(ZIP64_RECORD_LENGTH + 16, 1, true);
	return array;
}

async function createZipFile(lastEntryOptions, { extraEntry, zip64 } = {}) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { zip64 });
	await zipWriter.add(FILENAMES[0], new zip.TextReader(FILENAMES[0]));
	await zipWriter.add(FILENAMES[1], new zip.TextReader(FILENAMES[1]), lastEntryOptions);
	if (extraEntry) {
		await zipWriter.add("c.txt", new zip.TextReader("c.txt"));
	}
	return zipWriter.close();
}

async function checkCopies(data) {
	const reader = new zip.Uint8ArrayReader(data);
	for (const options of [{}, { filter: () => true }]) {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.appendZip(reader, options);
		await checkZipFile(await zipWriter.close(), true);
	}
	const zipFs = new zip.fs.FS();
	await zipFs.importUint8Array(data);
	await checkZipFile(await zipFs.exportUint8Array(), true);
}

function checkLocator(data, expectedZip64) {
	const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
	const endOffset = data.length - END_OF_CENTRAL_DIR_LENGTH;
	const locatorOffset = endOffset - ZIP64_LOCATOR_LENGTH;
	const zip64 = view.getUint32(locatorOffset, true) == 0x07064b50;
	if (zip64 != expectedZip64) {
		throw new Error("expected " + (expectedZip64 ? "a" : "no") + " Zip64 locator");
	}
	if (zip64 && view.getUint32(locatorOffset + 8, true) != locatorOffset - ZIP64_RECORD_LENGTH) {
		throw new Error("expected the Zip64 locator to point to the record preceding it");
	}
}

async function checkZipFile(data, expectedZip64) {
	checkLocator(data, expectedZip64);
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data), { strictness: "strict" });
	const entries = await zipReader.getEntries();
	for (const entry of entries) {
		if (await entry.getData(new zip.TextWriter()) != entry.filename) {
			throw new Error("unexpected content for " + entry.filename);
		}
	}
	await zipReader.close();
	if (entries.slice(0, 2).map(({ filename }) => filename).join() != FILENAMES.join()) {
		throw new Error("unexpected entries: " + entries.map(({ filename }) => filename).join());
	}
}

async function checkExportedSize(comment) {
	const zipFs = new zip.fs.FS();
	for (const filename of FILENAMES) {
		zipFs.addText(filename, filename, { comment });
	}
	const size = await zipFs.getExportedSize({ level: 0 });
	const data = await zipFs.exportUint8Array({ level: 0 });
	await checkZipFile(data, true);
	if (size != data.length) {
		throw new Error("expected an exported size of " + data.length + " bytes, got " + size);
	}
}

async function checkRemovedEntries(content) {
	for (const removed of [true, false]) {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		if (removed) {
			await zipWriter.add(FILENAMES[0], new zip.Uint8ArrayReader(content), { level: 0, dataDescriptor: false });
			zipWriter.remove(FILENAMES[0]);
		}
		const data = await zipWriter.close();
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
		const entries = await zipReader.getEntries();
		await zipReader.close();
		if (entries.length) {
			throw new Error("expected no entries");
		}
		if (removed) {
			checkLocator(data, true);
		} else if (data.length != END_OF_CENTRAL_DIR_LENGTH) {
			throw new Error("expected an empty zip file of " + END_OF_CENTRAL_DIR_LENGTH + " bytes, got " + data.length);
		}
	}
}

async function checkDisabledZip64(comment) {
	await createZipFile({ comment: "comment" }, { zip64: false });
	let error;
	try {
		await createZipFile({ comment }, { zip64: false });
	} catch (closeError) {
		error = closeError;
	}
	if (!error || error.message != zip.ERR_UNSUPPORTED_FORMAT) {
		throw new Error("expected " + zip.ERR_UNSUPPORTED_FORMAT + ", got " + (error ? error.message : "no error"));
	}
}
