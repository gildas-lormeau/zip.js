/* global TransformStream, WritableStream, setTimeout */

// With the CRC-32 check, the output of the native codec is read eagerly into another stream, whose
// queue tells whether the reader keeps up. A piece of compressed data must not be written before the
// output of the previous one is counted there, otherwise a reader that stops costs the memory of two
// pieces instead of one. The codec is replaced by one that expands each piece into many chunks.

import * as zip from "../zip-lib.js";

const PIECE_LENGTH = 64 * 1024;
const PIECES_COUNT = 8;
const CHUNKS_PER_PIECE = 40;
const CHUNK_LENGTH = 64 * 1024;
const STALL_DELAY = 200;
const FILENAME = "entry.bin";
const STOP_MESSAGE = "stopped by the test";

export { test };

async function test() {
	let piecesCount = 0;
	class ExpandingDecompressionStream extends TransformStream {
		constructor() {
			super({
				transform(chunk, controller) {
					if (chunk.length == PIECE_LENGTH) {
						piecesCount++;
						for (let index = 0; index < CHUNKS_PER_PIECE; index++) {
							controller.enqueue(new Uint8Array(CHUNK_LENGTH));
						}
					}
				}
			});
		}
	}
	try {
		zip.configure({ useWebWorkers: false, DecompressionStream: ExpandingDecompressionStream });
		const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
		await zipWriter.add(FILENAME, new zip.Uint8ArrayReader(new Uint8Array(PIECE_LENGTH * PIECES_COUNT)), {
			passThrough: true,
			compressionMethod: 8,
			uncompressedSize: CHUNK_LENGTH * CHUNKS_PER_PIECE * PIECES_COUNT,
			crc32: 0
		});
		const data = await zipWriter.close();
		const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(data));
		const [entry] = await zipReader.getEntries();
		let failWrite, resolveStalled;
		const stalled = new Promise(resolve => resolveStalled = resolve);
		const writable = new WritableStream({
			write() {
				resolveStalled();
				return new Promise((_, reject) => failWrite = reject);
			}
		});
		const result = entry.getData(writable, { checkCrc32: true }).then(() => null, error => error);
		await Promise.race([stalled, result]);
		await new Promise(resolve => setTimeout(resolve, STALL_DELAY));
		const stalledPiecesCount = piecesCount;
		if (failWrite) {
			failWrite(new Error(STOP_MESSAGE));
		}
		const error = await result;
		await zipReader.close();
		if (!error || error.message != STOP_MESSAGE) {
			throw new Error("unexpected result: " + (error && error.message));
		}
		if (stalledPiecesCount != 1) {
			throw new Error("the codec got " + stalledPiecesCount + " pieces while the reader was stopped");
		}
	} finally {
		zip.resetConfiguration();
		await zip.terminateWorkers();
	}
}
