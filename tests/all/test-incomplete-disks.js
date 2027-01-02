// The data of a volume can be shorter than announced, e.g. a truncated download. The data of the next volumes
// must not be read in its place.

import * as zip from "../zip-lib.js";

const CONTENT = "0123456789".repeat(100);
const VOLUME_SIZE = 300;
const MISSING_LENGTH = 10;

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { level: 0 });
		await zipWriter.add("file.txt", new zip.TextReader(CONTENT));
		const data = await zipWriter.close();
		for (const volumeSize of [1, 7, VOLUME_SIZE]) {
			if (await readContent(getVolumes(data, volumeSize).map(volume => new zip.Uint8ArrayReader(volume))) != CONTENT) {
				throw new Error("unexpected content with volumes of " + volumeSize + " bytes");
			}
		}
		for (const ReaderClass of [TruncatedReader, ResizedReader]) {
			const readers = getVolumes(data, VOLUME_SIZE).map((volume, indexVolume) =>
				indexVolume == 1 ? new ReaderClass(volume) : new zip.Uint8ArrayReader(volume));
			await expectIncompleteDisk(readers);
		}
	} finally {
		await zip.terminateWorkers();
	}
}

// returns less data than its size
class TruncatedReader extends zip.Uint8ArrayReader {

	constructor(volume) {
		super(volume);
		this.volume = volume;
	}

	readUint8Array(index, length) {
		return this.volume.slice(index, Math.min(index + length, this.size - MISSING_LENGTH));
	}
}

// finds out its size once the data is read, like a reader whose HEAD and GET responses differ
class ResizedReader extends zip.Uint8ArrayReader {

	constructor(volume) {
		super(volume);
		this.volume = volume;
		this.size -= MISSING_LENGTH;
	}

	readUint8Array(index, length) {
		this.size = this.volume.length;
		return super.readUint8Array(index, length);
	}
}

function getVolumes(data, volumeSize) {
	const volumes = [];
	for (let offset = 0; offset < data.length; offset += volumeSize) {
		volumes.push(data.slice(offset, offset + volumeSize));
	}
	return volumes;
}

async function readContent(readers) {
	const zipReader = new zip.ZipReader(readers);
	const [entry] = await zipReader.getEntries();
	return entry.getData(new zip.TextWriter());
}

async function expectIncompleteDisk(readers) {
	let error;
	try {
		await readContent(readers);
	} catch (readError) {
		error = readError;
	}
	if (!error || error.message != zip.ERR_INCOMPLETE_DISK) {
		throw new Error("expected " + zip.ERR_INCOMPLETE_DISK + ", got " + (error ? error.message : "no error"));
	}
}
