/* global AbortController */

import * as zip from "../zip-lib.js";

const MAX_WORKERS = 2;
const FILE_COUNT = 8;
const CONTENT = "lazy export ".repeat(512);

export { test };

async function test() {
	zip.configure({ maxWorkers: MAX_WORKERS, useWebWorkers: false });
	try {
		const source = new zip.ZipFS();
		for (let index = 0; index < FILE_COUNT; index++) {
			source.addText(index + ".txt", CONTENT);
		}
		const blob = await source.exportBlob();
		for (const bufferedWrite of [false, true]) {
			for (const passThrough of [false, true]) {
				await checkExport(blob, bufferedWrite, passThrough);
			}
		}
		await checkBufferedOrder(blob);
		await checkAbort(blob);
		await checkLateFailure(blob);
		await checkWriteFailure(blob);
	} finally {
		await zip.terminateWorkers();
		zip.resetConfiguration();
	}
}

async function checkExport(blob, bufferedWrite, passThrough) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const names = fs.children.map(child => child.name);
	const expectedSize = fs.children.reduce((sum, child) =>
		sum + (passThrough ? child.data.compressedSize : child.data.uncompressedSize), 0);
	let reads = 0, readsAtStart, readsAtFirstWrite, totalSize;
	class Output extends zip.Uint8ArrayWriter {
		writeUint8Array(bytes) {
			if (readsAtFirstWrite === undefined) {
				readsAtFirstWrite = reads;
			}
			return super.writeUint8Array(bytes);
		}
	}
	const writer = new Output();
	await fs.exportZip(writer, {
		bufferedWrite, level: 0,
		readerOptions: { passThrough, onstart: () => reads++ },
		onstart(size) {
			totalSize = size;
			readsAtStart = reads;
		}
	});
	const limit = bufferedWrite ? MAX_WORKERS : 1;
	if (readsAtStart !== 0 || !readsAtFirstWrite || readsAtFirstWrite > limit || reads != FILE_COUNT) {
		throw new Error("expected at most " + limit + " reads before the first write, got " + readsAtFirstWrite +
			" with " + readsAtStart + " before onstart and " + reads + " in total");
	}
	if (totalSize != expectedSize || fs.children.some(child => child.reader)) {
		throw new Error("incorrect export size or retained temporary reader");
	}
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(writer.getData()));
	const entries = await reader.getEntries();
	if (entries.map(entry => entry.filename).join() != names.join()) {
		throw new Error("lazy initialization changed entry order");
	}
	for (const entry of entries) {
		if (await entry.getData(new zip.TextWriter(), { checkCrc32: true }) != CONTENT) {
			throw new Error("unexpected content for " + entry.filename);
		}
	}
	await reader.close();
}

async function checkAbort(blob) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const controller = new AbortController();
	let reads = 0, error;
	try {
		await fs.exportBlob({
			bufferedWrite: false,
			signal: controller.signal,
			readerOptions: { onstart: () => reads++ },
			onentryprogress: () => controller.abort()
		});
	} catch (caught) {
		error = caught;
	}
	if (!error || reads != 1 || fs.children.some(child => child.reader)) {
		throw new Error("an aborted sequential export must stop after the first entry and release its reader");
	}
}

// Make the second read finish first, with a new file ready to write immediately.
async function checkBufferedOrder(blob) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const [first, second] = fs.children;
	const last = fs.addText("new.txt", CONTENT);
	let release;
	const ready = new Promise(resolve => release = resolve);
	const readFirst = first.data.getData;
	const readSecond = second.data.getData;
	first.data.getData = async (...args) => {
		await ready;
		return readFirst(...args);
	};
	second.data.getData = async (...args) => {
		try {
			return await readSecond(...args);
		} finally {
			release();
		}
	};
	const output = await fs.exportBlob({ bufferedWrite: true, filter: entry => [first, second, last].includes(entry) });
	const reader = new zip.ZipReader(new zip.BlobReader(output));
	const entries = await reader.getEntries();
	await reader.close();
	if (entries.map(entry => entry.filename).join() != [first.name, second.name, last.name].join()) {
		throw new Error("an entry overtook an earlier read");
	}
}

async function checkLateFailure(blob) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const failure = new Error("late read failure");
	const second = fs.children[1];
	second.data.getData = () => { throw failure; };
	const writer = new zip.ZipWriter(new zip.BlobWriter());
	let error;
	try {
		await fs.exportZip(writer, { bufferedWrite: false });
	} catch (caught) {
		error = caught;
	}
	if (error !== failure || error.entry !== second || error.entryName != second.name || fs.children.some(child => child.reader)) {
		throw new Error("expected the original error with entry context and no retained export readers");
	}
	const reader = new zip.ZipReader(new zip.BlobReader(await writer.close()));
	const entries = await reader.getEntries();
	if (entries.length != 1 || entries[0].filename != fs.children[0].name) {
		throw new Error("the caller's writer should retain the completed first entry");
	}
	await reader.close();
}

async function checkWriteFailure(blob) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const [first] = fs.children;
	await first.getText();
	const previousReader = first.reader;
	const failure = new Error("write failure");
	let temporaryReader, error;
	class FailingOutput extends zip.Uint8ArrayWriter {
		writeUint8Array() {
			throw failure;
		}
	}
	class ObservedWriter extends zip.ZipWriter {
		add(name, reader, options) {
			temporaryReader = reader;
			return super.add(name, reader, options);
		}
	}
	try {
		await fs.exportZip(new ObservedWriter(new FailingOutput()), { bufferedWrite: false });
	} catch (caught) {
		error = caught;
	}
	if (error !== failure || !temporaryReader || temporaryReader.data || first.reader !== previousReader) {
		throw new Error("a write failure must release the export blob and leave the previous reader alone");
	}
}
