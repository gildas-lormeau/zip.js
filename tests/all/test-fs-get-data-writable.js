/* global WritableStream, TextDecoder, URL, fetch */

// Locks the writer forms accepted by `ZipFileEntry#getData` on an entry added to the filesystem
// API: the declaration accepts a bare `WritableStream` and an object exposing a `writable`
// property, like the core `getData`, so both must be normalized rather than read as a Writer.

import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit.";

export { test };

async function test() {
	try {
		const fs = new zip.ZipFS();
		const entry = fs.addText("lorem.txt", TEXT_CONTENT);
		await assertWritten(entry, chunks => new WritableStream({ write(chunk) { chunks.push(chunk); } }), "WritableStream");
		await assertWritten(entry, chunks => ({ writable: new WritableStream({ write(chunk) { chunks.push(chunk); } }) }), "object with a writable property");
		await checkImportedReads(await fs.exportBlob(), {});
		await checkImportedReads(await fs.exportBlob({ password: "secret" }), { password: "secret" });
		await checkStreaming();
		await checkEarlyFailures("lorem-encrypted.zip", {}, zip.ERR_ENCRYPTED);
		await checkEarlyFailures("lorem-encrypted.zip", { password: "wrong" }, zip.ERR_INVALID_PASSWORD);
		await checkEarlyFailures("lorem-bzip2.zip", {}, zip.ERR_UNSUPPORTED_COMPRESSION);
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkEarlyFailures(filename, options, message) {
	const data = new Uint8Array(await (await fetch(new URL("../data/" + filename, import.meta.url))).arrayBuffer());
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	const [file] = await reader.getEntries();
	const fs = new zip.ZipFS();
	await fs.importUint8Array(data);
	for (const entry of [fs.children[0], file]) {
		for (const preventClose of [false, true]) {
			let aborted;
			const writable = new WritableStream({
				abort(reason) {
					aborted = reason;
					throw new Error("destination cleanup failed");
				}
			});
			const [result] = await Promise.allSettled([entry.getData({ writable }, { ...options, preventClose })]);
			if (!result.reason || result.reason.message != message || writable.locked || aborted !== (preventClose ? undefined : result.reason)) {
				throw new Error("unexpected destination state after " + message);
			}
			if (preventClose) {
				await writable.getWriter().close();
			}
		}
	}
	await reader.close();
}

async function checkStreaming() {
	zip.configure({ chunkSize: 4096, useWebWorkers: false });
	const source = new zip.ZipFS();
	const bytes = new Uint8Array(512 * 1024).fill(42);
	source.addUint8Array("file.bin", bytes);
	const fs = new zip.ZipFS();
	await fs.importUint8Array(await source.exportUint8Array({ level: 0 }));
	const [entry] = fs.children;
	let inputEnded = false, streamed = false, written = 0;
	const writable = new WritableStream({
		write(chunk) {
			if (!inputEnded) {
				streamed = true;
			}
			written += chunk.length;
		}
	});
	const result = await entry.getWritable(writable, {
		preventClose: true, checkCrc32: true,
		onend() {
			inputEnded = true;
		}
	});
	if (!streamed || !inputEnded || written != bytes.length || result !== writable || writable.locked) {
		throw new Error("expected output before the input finished and an unlocked destination");
	}
	await writable.getWriter().close();
	const failure = new Error("write failed");
	const broken = new WritableStream({ write() { throw failure; } });
	let error;
	try {
		await entry.getWritable(broken, { preventClose: true });
	} catch (caught) {
		error = caught;
	}
	if (error !== failure || broken.locked) {
		throw new Error("expected the original destination error and an unlocked stream");
	}
}

async function checkImportedReads(blob, options) {
	const fs = new zip.ZipFS();
	await fs.importBlob(blob);
	const [entry] = fs.children;
	await entry.getWritable(new WritableStream(), options);
	assertReleased(entry, entry.uncompressedSize);
	const extracted = await entry.getBlob("text/plain", options);
	assertReleased(entry, entry.uncompressedSize);
	if (await extracted.text() != TEXT_CONTENT || await entry.getText(undefined, options) != TEXT_CONTENT) {
		throw new Error("releasing an imported reader must preserve the result and allow another read");
	}
	const bytes = await entry.reader.readUint8Array(0, entry.reader.size);
	if (new TextDecoder().decode(bytes) != TEXT_CONTENT) {
		throw new Error("the exposed reader must remain usable after extraction");
	}
	await entry.getUint8Array({ passThrough: true });
	assertReleased(entry, entry.data.compressedSize);

	const failure = new Error("write failed");
	let error;
	try {
		await entry.getWritable(new WritableStream({ write() { throw failure; } }), options);
	} catch (caught) {
		error = caught;
	}
	if (error !== failure) {
		throw new Error("expected the original write failure");
	}
	assertReleased(entry, entry.uncompressedSize);

	let started = false;
	error = undefined;
	try {
		await entry.getData({
			init() { throw failure; },
			writable: new WritableStream()
		}, { ...options, onstart: () => started = true });
	} catch (caught) {
		error = caught;
	}
	if (error !== failure || started || entry.reader.data) {
		throw new Error("a failed destination initialization must not leave an extraction running");
	}
}

function assertReleased(entry, expectedSize) {
	if (entry.reader.size != expectedSize || entry.reader.data || entry.reader.initialized) {
		throw new Error("the reader must retain its size and release the temporary blob");
	}
}

async function assertWritten(entry, createWriter, label) {
	const chunks = [];
	await entry.getData(createWriter(chunks));
	const text = new TextDecoder().decode(concatChunks(chunks));
	if (text != TEXT_CONTENT) {
		throw new Error("unexpected content with a " + label + ": \"" + text + "\"");
	}
}

function concatChunks(chunks) {
	let length = 0;
	for (const chunk of chunks) {
		length += chunk.length;
	}
	const result = new Uint8Array(length);
	let offset = 0;
	for (const chunk of chunks) {
		result.set(chunk, offset);
		offset += chunk.length;
	}
	return result;
}
