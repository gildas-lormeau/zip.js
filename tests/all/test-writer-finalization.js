/* global WritableStream */

import * as zip from "../zip-lib.js";

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	try {
		for (const split of [false, true]) {
			for (const zip64 of [false, true]) {
				for (const failure of ["throw", "size", "format"]) {
					await retryClose(split, zip64, failure);
				}
			}
		}
		await freezeEntries();
		await failDestination(false);
		await failDestination(true);
	} finally {
		zip.resetConfiguration();
	}
}

async function retryClose(split, zip64, failure) {
	const disks = [];
	function* nextDisk() {
		while (true) {
			const disk = new zip.Uint8ArrayWriter();
			disk.maxSize = 220;
			disks.push(disk);
			yield disk;
		}
	}
	const output = split ? new zip.SplitDataWriter(nextDisk(), 220) : new zip.Uint8ArrayWriter();
	const writer = new zip.ZipWriter(output, { zip64, level: 0 });
	const filenames = ["first", "second", "third"];
	for (const name of filenames) {
		const comment = failure == "format" && name == "third" ? "PK\x06\x07" + "x".repeat(16) : "";
		await writer.add(name, new zip.TextReader(name), { comment });
	}
	const size = output.size;
	const error = new Error("signing failed");
	const expected = failure == "format" ? zip.ERR_UNSUPPORTED_FORMAT : failure == "size" ? zip.ERR_INVALID_SIGNATURE_DATA : error.message;
	const options = failure == "format" ? { zip64: false } : {
		signCentralDirectory() {
			if (failure == "throw") {
				throw error;
			}
			return new Uint8Array(65536);
		}
	};
	const [result] = await Promise.allSettled([writer.close(undefined, options)]);
	if (!result.reason || result.reason.message != expected || output.size != size) {
		throw new Error("expected " + expected + " before writing any directory bytes");
	}
	if (failure != "size") {
		await writer.add("last", new zip.TextReader("last"));
		filenames.push("last");
	}
	const data = await writer.close();
	const parts = split ? await Promise.all(disks.map(disk => disk.getData())) : [data];
	const readers = parts.map(part => new zip.Uint8ArrayReader(part));
	const reader = new zip.ZipReader(split ? readers : readers[0], { strictness: "strict", checkCrc32: true });
	const entries = await reader.getEntries();
	if (entries.map(entry => entry.filename).join() != filenames.join() || (split && parts.length < 2)) {
		throw new Error("unexpected entries or disks after retry");
	}
	for (const entry of entries) {
		if (await entry.getData(new zip.TextWriter()) != entry.filename) {
			throw new Error("unreadable entry after retry");
		}
	}
	await reader.close();
	return parts;
}

async function freezeEntries() {
	const source = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await source.add("extra", new zip.TextReader("extra"));
	const data = await source.close();
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	const pending = writer.add("first", new zip.TextReader("first"));
	let removed, attempts;
	const closing = writer.close(undefined, {
		onprogress() {
			removed = writer.remove("first");
		},
		async signCentralDirectory() {
			attempts = await Promise.allSettled([
				writer.add("late", new zip.TextReader("late")),
				writer.appendZip(new zip.Uint8ArrayReader(data))
			]);
			return new Uint8Array([1]);
		}
	});
	await Promise.all([pending, writer.add("second", new zip.TextReader("second"))]);
	const output = await closing;
	if (removed !== false || writer.remove("first") || attempts.some(result => !result.reason || result.reason.message != zip.ERR_ZIP_WRITER_CLOSED)) {
		throw new Error("entries changed during finalization");
	}
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(output), { strictness: "strict" });
	if ((await reader.getEntries()).map(entry => entry.filename).join() != "first,second") {
		throw new Error("close must wait for entries added while writes are pending");
	}
	await reader.close();
}

async function failDestination(onClose) {
	let finish, started, writingDirectory;
	const ready = new Promise(resolve => started = resolve);
	const error = new Error("destination failed");
	const writer = new zip.ZipWriter(new WritableStream({
		write() {
			if (writingDirectory && !onClose) {
				throw error;
			}
		},
		async close() {
			started();
			await new Promise(resolve => finish = resolve);
			throw error;
		}
	}));
	await writer.add("file", new zip.TextReader("content"));
	writingDirectory = true;
	const first = writer.close();
	if (onClose) {
		await ready;
	}
	const second = writer.close();
	if (onClose) {
		finish();
	}
	const results = await Promise.allSettled([first, second]);
	const [later] = await Promise.allSettled([writer.close()]);
	if (writer.remove("file") || results.concat(later).some(result => result.reason !== error)) {
		throw new Error("close must keep reporting the original destination error");
	}
}
