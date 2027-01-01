/* global Blob, WritableStream */

import * as zip from "../zip-lib.js";

export { test };

async function readWithLimits(data, { maxInput, maxEntries, maxFile, maxTotal }, startFile) {
	for (const limit of [maxInput, maxEntries, maxFile, maxTotal]) {
		if (!Number.isSafeInteger(limit) || limit < 0) {
			throw new RangeError("Invalid limit");
		}
	}
	if (data.byteLength > maxInput) {
		throw new RangeError("Input too large");
	}
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data), {
		strictness: "strict",
		checkOverlappingEntry: true,
		checkCrc32: true
	});
	try {
		const files = [];
		let count = 0, remaining = maxTotal;
		for await (const entry of reader.getEntriesGenerator()) {
			if (++count > maxEntries) {
				throw new RangeError("Too many entries");
			}
			if (entry.directory) {
				continue;
			}
			const size = entry.uncompressedSize;
			if (!Number.isSafeInteger(size) || size < 0 || size > maxFile || size > remaining) {
				throw new RangeError("Invalid or excessive file size");
			}
			remaining -= size;
			files.push(entry);
		}
		for (const file of files) {
			const stage = await startFile(file.filename);
			let bytesLeft = file.uncompressedSize;
			await file.getData(new WritableStream({
				write(chunk) {
					if (chunk.byteLength > bytesLeft) {
						throw new RangeError("Excess output");
					}
					bytesLeft -= chunk.byteLength;
					return stage(chunk);
				}
			}));
			if (bytesLeft != 0) {
				throw new Error("Incomplete file");
			}
		}
	} finally {
		await reader.close();
	}
}

async function test() {
	const writer = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await writer.add("dir/", null, { directory: true });
	await writer.add("dir/one", new zip.TextReader("abc"));
	await writer.add("dir/two", new zip.TextReader("de"));
	await writer.add("empty", new zip.TextReader(""));
	const data = await writer.close();
	const limits = { maxInput: data.byteLength, maxEntries: 4, maxFile: 3, maxTotal: 5 };
	const output = new Map();
	for (const option of Object.keys(limits)) {
		const smaller = { ...limits, [option]: limits[option] - 1 };
		await expectFailure(readWithLimits(data, smaller, startFile), RangeError);
		if (output.size) {
			throw new Error("Data written before checking " + option);
		}
	}
	await expectFailure(readWithLimits(data, limits, () => () => {
		throw new Error("Storage full");
	}), Error, "Storage full");
	await readWithLimits(data, limits, startFile);
	if (output.size != 3 || await text("dir/one") != "abc" || await text("dir/two") != "de" || await text("empty") !== "") {
		throw new Error("Unexpected data at the exact limits");
	}

	function startFile(filename) {
		const chunks = [];
		output.set(filename, chunks);
		return chunk => chunks.push(chunk);
	}

	function text(filename) {
		if (!output.has(filename)) {
			throw new Error("Missing file " + filename);
		}
		return new Blob(output.get(filename)).text();
	}
}

async function expectFailure(operation, type, message) {
	try {
		await operation;
	} catch (error) {
		if (error instanceof type && (!message || error.message == message)) {
			return;
		}
		throw error;
	}
	throw new Error("Expected the read to fail");
}
