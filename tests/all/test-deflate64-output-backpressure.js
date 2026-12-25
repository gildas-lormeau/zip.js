/* global WritableStream */

// The data is one literal followed by copies of the longest Deflate64 match (65538 bytes in 29 bits),
// so 726 bytes inflate to 13 MB. The codecs used to inflate a whole input chunk whatever the reader
// did, long before the output size was checked or the read was cancelled; they must stop once 1 MB is
// waiting to be read. A codec that stopped has a pending write when the reader cancels, and the write
// rejects; a codec that inflated everything has already resolved it. The entry must still read whole
// when its size is right, and fail when the size is wrong. The wasm codec can only be reached when the
// library under test is not a bundle, whose module graph the loader import cannot reach.

import * as zip from "../zip-lib.js";
import { ZipReader } from "../../lib/zip-fs-wasm.js";
import { DecompressionStreamZlib as DecompressionStreamWasm } from "../../lib/core/streams/zlib-wasm/zlib-streams-loader.js";
import { CompressionStreamZlib, DecompressionStreamZlib } from "../../lib/core/streams/zlib-js/zlib-streams.min.js";

const FILENAME = "a.txt";
const LITERAL = 65;
const MATCH_LENGTH = 65538;
const MATCHES = 200;
const UNCOMPRESSED_SIZE = 1 + MATCHES * MATCH_LENGTH;
const COMPRESSION_METHOD_DEFLATE_64 = 9;

export { test };

async function test() {
	const data = createData();
	try {
		zip.configure({ useWebWorkers: false });
		await testEntry(data);
		if (zip.ZipReader == ZipReader) {
			await testCancelledRead(DecompressionStreamWasm, data, "wasm");
		}
		// JS implementation, configured like index-native.js does
		zip.configure({
			wasmURI: null,
			CompressionStreamZlib: null,
			DecompressionStreamZlib: null,
			CompressionStreamFallback: CompressionStreamZlib,
			DecompressionStreamFallback: DecompressionStreamZlib
		});
		await testEntry(data);
		await testCancelledRead(DecompressionStreamZlib, data, "js");
	} finally {
		zip.resetConfiguration();
		await zip.terminateWorkers();
	}
}

async function testEntry(data) {
	const length = await readEntry(await createZip(data, UNCOMPRESSED_SIZE));
	if (length != UNCOMPRESSED_SIZE) {
		throw new Error("read " + length + " bytes");
	}
	let error;
	try {
		await readEntry(await createZip(data, 1));
	} catch (readError) {
		error = readError;
	}
	if (!error || error.message != zip.ERR_INVALID_UNCOMPRESSED_SIZE) {
		throw new Error("wrong uncompressed size: " + (error ? error.message : "not rejected"));
	}
}

async function testCancelledRead(DecompressionStream, data, name) {
	const { readable, writable } = new DecompressionStream("deflate64-raw");
	const written = writable.getWriter().write(data).then(() => true, () => false);
	const reader = readable.getReader();
	const { value } = await reader.read();
	await reader.cancel(new Error("cancelled"));
	if (!value.length || await written) {
		throw new Error("the " + name + " codec inflated the whole chunk before the reader cancelled");
	}
}

async function readEntry(zipData) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(zipData));
	let length = 0;
	try {
		const [entry] = await zipReader.getEntries();
		await entry.getData(new WritableStream({
			write(chunk) {
				length += chunk.length;
			}
		}));
	} finally {
		await zipReader.close();
	}
	return length;
}

async function createZip(data, uncompressedSize) {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(data), {
		passThrough: true,
		compressionMethod: COMPRESSION_METHOD_DEFLATE_64,
		uncompressedSize,
		crc32: 0
	});
	return zipWriter.close();
}

function createData() {
	const bytes = [];
	let byte = 0;
	let bitCount = 0;
	writeBits(1, 1);
	writeBits(1, 2);
	writeCode(0x30 + LITERAL, 8);
	for (let index = 0; index < MATCHES; index++) {
		writeCode(0xc5, 8);
		writeBits(0xffff, 16);
		writeCode(0, 5);
	}
	writeCode(0, 7);
	if (bitCount) {
		bytes.push(byte);
	}
	return new Uint8Array(bytes);

	function writeBits(value, length) {
		for (let index = 0; index < length; index++) {
			byte |= ((value >> index) & 1) << bitCount;
			bitCount++;
			if (bitCount == 8) {
				bytes.push(byte);
				byte = 0;
				bitCount = 0;
			}
		}
	}

	function writeCode(code, length) {
		for (let index = length - 1; index >= 0; index--) {
			writeBits((code >> index) & 1, 1);
		}
	}
}
