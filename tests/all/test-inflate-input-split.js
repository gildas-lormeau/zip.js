/* global DecompressionStream, WritableStream */

// The native DecompressionStream of the browsers and Deno inflates the whole chunk it is given before
// the reader can take anything, so the memory a hostile entry costs is proportional to the length of
// that chunk. The compressed data is therefore written in pieces of 64 KB, whatever the chunk size is.
// The pieces are recorded in front of the native codec, with and without the CRC-32 check, which feed
// it through two different routes, and the content must come out unchanged. Without the check, a host
// that supports "gzip" but not "deflate-raw", e.g. Chrome 87, reads the entry with the bundled codec.

import * as zip from "../zip-lib.js";

const MAX_INPUT_LENGTH = 64 * 1024;
const CONTENT_LENGTH = 600001;
const FILENAME = "random.bin";

export { test };

async function test() {
	const content = createContent();
	let inputLengths = [];
	class RecordingDecompressionStream {
		constructor(format) {
			const { readable, writable } = new DecompressionStream(format);
			const writer = writable.getWriter();
			this.readable = readable;
			this.writable = new WritableStream({
				write(chunk) {
					inputLengths.push(chunk.length);
					return writer.write(chunk);
				},
				close: () => writer.close(),
				abort: reason => writer.abort(reason)
			});
		}
	}
	try {
		zip.configure({ useWebWorkers: false, DecompressionStream: RecordingDecompressionStream });
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(content));
		const data = await zipWriter.close();
		for (const checkCrc32 of supportsDeflateRaw() ? [false, true] : [true]) {
			inputLengths = [];
			const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
			const [entry] = await zipReader.getEntries();
			const result = await entry.getData(new zip.Uint8ArrayWriter(), { checkCrc32 });
			await zipReader.close();
			const label = "checkCrc32=" + checkCrc32 + ": ";
			if (result.length != content.length || result.some((value, index) => value != content[index])) {
				throw new Error(label + "the content differs");
			}
			const totalLength = inputLengths.reduce((total, length) => total + length, 0);
			if (totalLength < entry.compressedSize) {
				throw new Error(label + "the native codec got " + totalLength + " bytes");
			}
			const maxLength = Math.max(...inputLengths);
			if (maxLength > MAX_INPUT_LENGTH) {
				throw new Error(label + "the native codec got a chunk of " + maxLength + " bytes");
			}
		}
	} finally {
		zip.resetConfiguration();
		await zip.terminateWorkers();
	}
}

function supportsDeflateRaw() {
	try {
		return Boolean(new DecompressionStream("deflate-raw"));
	} catch {
		return false;
	}
}

function createContent() {
	const content = new Uint8Array(CONTENT_LENGTH);
	let seed = 42;
	for (let index = 0; index < content.length; index++) {
		seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
		content[index] = seed >> 16;
	}
	return content;
}
