import * as zip from "../zip-lib.js";

// Small segments put many boundaries in each zip file, so that few entries are enough to cut the data and the
// data descriptors at most of their offsets, and to leave various free spaces before the other records. The
// content is kept in memory because reading blobs is slow in browsers.
const ENTRIES_LENGTH = 8;
const MIN_SEGMENT_SIZE = 130;
const MAX_SEGMENT_SIZE = 430;
const SEGMENT_SIZE_STEP = 5;
const CONTENTS = new Array(ENTRIES_LENGTH).fill().map((_, indexContent) => String.fromCharCode(65 + indexContent).repeat(50 + indexContent * 7));

export { test };

async function test() {
	zip.configure({ chunkSize: 1024, useWebWorkers: false });
	for (const zip64 of [false, true]) {
		for (const parallel of [false, true]) {
			for (let segmentSize = MIN_SEGMENT_SIZE; segmentSize <= MAX_SEGMENT_SIZE; segmentSize += SEGMENT_SIZE_STEP) {
				await testSegmentSize(segmentSize, parallel, zip64);
			}
		}
	}
	await zip.terminateWorkers();
}

async function testSegmentSize(segmentSize, parallel, zip64) {
	const writers = [];
	function* writerGenerator() {
		while (true) {
			const writer = new zip.Uint8ArrayWriter();
			writer.maxSize = segmentSize;
			writers.push(writer);
			yield writer;
		}
	}
	const zipWriter = new zip.ZipWriter(writerGenerator(), { zip64 });
	if (parallel) {
		await Promise.all(CONTENTS.map((content, indexContent) => zipWriter.add("file" + indexContent + ".txt", new zip.TextReader(content), { level: 0 })));
	} else {
		for (let indexContent = 0; indexContent < CONTENTS.length; indexContent++) {
			await zipWriter.add("file" + indexContent + ".txt", new zip.TextReader(CONTENTS[indexContent]), { level: 0 });
		}
	}
	await zipWriter.close();
	const readers = await Promise.all(writers.map(async writer => new zip.Uint8ArrayReader(await writer.getData())));
	// the other modes find the records again when their offsets are wrong
	const zipReader = new zip.ZipReader(new zip.SplitDataReader(readers), { strictness: "strict" });
	const entries = await zipReader.getEntries();
	if (entries.length != CONTENTS.length) {
		throw new Error();
	}
	for (const entry of entries) {
		const data = await entry.getData(new zip.TextWriter());
		if (data != CONTENTS[Number(entry.filename.match(/\d+/)[0])]) {
			throw new Error();
		}
	}
	await zipReader.close();
}
