// The disk number of an entry can be greater than the number of the last disk, e.g. 1 in a zip file cut
// into volumes after its creation, whose end record declares a single disk. The offset is absolute in this
// case: the volumes and the joined zip file must give the same content, and strict mode must reject both.

import * as zip from "../zip-lib.js";

const FILENAMES = ["a.txt", "b.txt"];
const CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const DISK_NUMBER_OFFSET = 34;

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0 });
		for (const filename of FILENAMES) {
			await zipWriter.add(filename, new zip.TextReader("content of " + filename));
		}
		const data = await zipWriter.close();
		for (const diskNumber of [0, 1, 7]) {
			const patchedData = data.slice();
			setDiskNumber(patchedData, diskNumber);
			for (const getReader of [getSingleReader, getVolumeReaders]) {
				await checkEntries(getReader(patchedData), diskNumber);
				await checkStrictMode(getReader(patchedData), diskNumber);
			}
		}
	} finally {
		await zip.terminateWorkers();
	}
}

function setDiskNumber(data, diskNumber) {
	const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
	for (let offset = data.length - 4; offset >= 0; offset--) {
		if (view.getUint32(offset, true) == CENTRAL_HEADER_SIGNATURE) {
			view.setUint16(offset + DISK_NUMBER_OFFSET, diskNumber, true);
			return;
		}
	}
	throw new Error("central directory header not found");
}

function getSingleReader(data) {
	return new zip.Uint8ArrayReader(data);
}

function getVolumeReaders(data) {
	return [data.subarray(0, 10), data.subarray(10)].map(volume => new zip.Uint8ArrayReader(volume));
}

async function checkEntries(reader, diskNumber) {
	const zipReader = new zip.ZipReader(reader);
	const entries = await zipReader.getEntries();
	for (const [indexEntry, entry] of entries.entries()) {
		const content = await entry.getData(new zip.TextWriter());
		if (entry.filename != FILENAMES[indexEntry] || content != "content of " + FILENAMES[indexEntry]) {
			throw new Error("unexpected content with the disk number " + diskNumber + ": " + content);
		}
	}
	const reasons = zipReader.warnings.map(({ reason }) => reason).join();
	if (reasons != (diskNumber ? zip.WARNING_MISMATCHED_DISK_NUMBERS : "")) {
		throw new Error("unexpected warnings with the disk number " + diskNumber + ": " + reasons);
	}
	await zipReader.close();
}

async function checkStrictMode(reader, diskNumber) {
	let error;
	try {
		await new zip.ZipReader(reader, { strictness: "strict" }).getEntries();
	} catch (listingError) {
		error = listingError;
	}
	const reason = error && error.reason;
	if (reason != (diskNumber ? zip.WARNING_MISMATCHED_DISK_NUMBERS : undefined)) {
		throw new Error("unexpected result in strict mode with the disk number " + diskNumber + ": " + reason);
	}
}
