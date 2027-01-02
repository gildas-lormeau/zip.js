/* global AbortController, Blob, URL, WritableStream, fetch */

import * as zip from "../zip-lib.js";

export { test };

async function test() {
	zip.configure({ useWebWorkers: false });
	const data = new Uint8Array(await (await fetch(new URL("../data/lorem-encrypted.zip", import.meta.url))).arrayBuffer());
	const reader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
	try {
		const [file] = await reader.getEntries();
		const fs = new zip.ZipFS();
		await fs.importUint8Array(data);
		const [imported] = fs.children;
		const controller = new AbortController();
		controller.abort();
		for (const Writer of [zip.BlobWriter, zip.TextWriter, zip.Uint8ArrayWriter, zip.Data64URIWriter]) {
			const expected = await read(file, new Writer());
			for (const entry of [file, imported]) {
				await retry(entry, new Writer(), {}, zip.ERR_ENCRYPTED, expected);
				await retry(entry, new Writer(), { signal: controller.signal }, "AbortError", expected);
				await retry(entry, new Writer(), { password: "wrong" }, zip.ERR_INVALID_PASSWORD, expected);
			}
		}
		for (const options of [{ checkPasswordOnly: true }, { checkOverlappingEntryOnly: true }]) {
			await checkDestination(file, options);
			await checkIgnoredOptions(data, options, await read(file, new zip.TextWriter()));
		}
	} finally {
		await reader.close();
		zip.resetConfiguration();
	}
}

async function read(entry, writer) {
	const data = await entry.getData(writer, { password: "password" });
	return data instanceof Blob ? data.text() : data.toString();
}

async function retry(entry, writer, options, expectedError, expected) {
	const [result] = await Promise.allSettled([entry.getData(writer, options)]);
	if (!result.reason || (options.signal ? result.reason.name : result.reason.message) != expectedError) {
		throw new Error("expected " + expectedError + " on the first read");
	}
	if (await read(entry, writer) !== expected) {
		throw new Error("unexpected content when reusing the writer after " + expectedError);
	}
}

// the filesystem API ignores these options: it writes the content, and aborts the destination when it fails
async function checkIgnoredOptions(data, options, expected) {
	for (const importOptions of [{ password: "password" }, { passwords: ["password"] }, {}]) {
		const fs = new zip.ZipFS();
		await fs.importUint8Array(data, importOptions);
		let length = 0;
		let closed, aborted;
		const writable = new WritableStream({
			write(chunk) { length += chunk.length; },
			close() { closed = true; },
			abort(reason) { aborted = reason; }
		});
		const [result] = await Promise.allSettled([fs.children[0].getData(writable, options)]);
		if (importOptions.password || importOptions.passwords) {
			if (result.reason || !closed || length != expected.length) {
				throw new Error("the filesystem API must write the content");
			}
		} else if (!result.reason || result.reason.message != zip.ERR_ENCRYPTED || aborted !== result.reason) {
			throw new Error("a failed read must abort the destination");
		}
	}
}

async function checkDestination(entry, options) {
	let aborted = false;
	const writable = new WritableStream({ abort() { aborted = true; } });
	const [result] = await Promise.allSettled([entry.getData(writable, options)]);
	if (!result.reason || result.reason.message != zip.ERR_ENCRYPTED || aborted || writable.locked) {
		throw new Error("a failed check must leave the destination untouched");
	}
	await entry.getData(writable, { ...options, password: "password" });
	await writable.getWriter().close();
}
