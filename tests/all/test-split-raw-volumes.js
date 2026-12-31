/* global TextEncoder */

import * as zip from "../zip-lib.js";

const CONTENTS = new Map([["lorem.txt", "Lorem ipsum dolor sit amet. ".repeat(8)], ["empty.txt", ""], ["dir/stored.txt", "stored"]]);

export { test };

// 7-Zip ("name.zip.001", "name.zip.002"...) and "split" cut a regular zip file into volumes, its records do not mention disks
async function test() {
	zip.configure({ useWebWorkers: false });
	for (const zip64 of [false, true]) {
		const data = await createZip(zip64);
		for (let volumeSize = 1; volumeSize < data.length; volumeSize++) {
			await testVolumes(data, volumeSize);
		}
	}
	await testAppendZip();
	await zip.terminateWorkers();
}

async function createZip(zip64) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter(), { zip64 });
	for (const [filename, content] of CONTENTS) {
		await zipWriter.add(filename, new zip.TextReader(content), { level: filename == "lorem.txt" ? 5 : 0 });
	}
	return zipWriter.close(new TextEncoder().encode("comment"));
}

function getSplitReader(data, volumeSize) {
	const volumes = [];
	for (let offset = 0; offset < data.length; offset += volumeSize) {
		volumes.push(new zip.Uint8ArrayReader(data.slice(offset, offset + volumeSize)));
	}
	return new zip.SplitDataReader(volumes);
}

async function testVolumes(data, volumeSize) {
	const zipReader = new zip.ZipReader(getSplitReader(data, volumeSize), { checkCrc32: true, strictness: "strict" });
	await checkEntries(zipReader, "volumes of " + volumeSize + " bytes");
}

async function testAppendZip() {
	const data = await createZip(false);
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.appendZip(getSplitReader(data, 100));
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(await zipWriter.close()), { checkCrc32: true });
	await checkEntries(zipReader, "appended volumes");
}

async function checkEntries(zipReader, description) {
	const entries = await zipReader.getEntries();
	if (entries.length != CONTENTS.size || zipReader.warnings.length) {
		throw new Error("unexpected entries or warnings with " + description);
	}
	for (const entry of entries) {
		if (await entry.getData(new zip.TextWriter()) != CONTENTS.get(entry.filename)) {
			throw new Error("unexpected content of " + entry.filename + " with " + description);
		}
	}
	await zipReader.close();
}
