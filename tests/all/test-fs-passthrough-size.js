import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.".repeat(100);

export { test };

async function test() {
	await testSizes({});
	await testSizes({ level: 0 });
	await testSizes({ password: "password" });
	await testSizes({ password: "password", zipCrypto: true });
	await testSwitchingModes();
	await zip.terminateWorkers();
}

async function testSwitchingModes() {
	const source = new zip.ZipFS();
	source.addText("text.txt", TEXT_CONTENT);
	const blob = await source.exportBlob();
	for (const importedRaw of [false, true]) {
		const fs = new zip.ZipFS();
		await fs.importBlob(blob, { passThrough: importedRaw });
		const [entry] = fs.children;
		const { compressedSize, uncompressedSize } = entry.data;
		const originalSize = importedRaw ? compressedSize : uncompressedSize;
		// Alternate between stored output and a raw copy of the deflated source.
		for (const passThrough of [true, false, true]) {
			const readerOptions = { passThrough };
			const expectedSize = passThrough ? compressedSize : uncompressedSize;
			let progress, total;
			const options = {
				level: 0,
				readerOptions,
				onprogress(index, size) {
					progress = index;
					total = size;
				}
			};
			const predicted = await fs.getExportedSize(options);
			const output = await fs.exportBlob(options);
			if (output.size != predicted || progress != expectedSize || total != expectedSize) {
				throw new Error("expected " + predicted + " bytes and progress " + expectedSize +
					", got " + output.size + " bytes and progress " + progress + "/" + total);
			}
			if (entry.uncompressedSize != originalSize) {
				throw new Error("export changed the size of the imported entry");
			}
			const [copy] = await new zip.ZipReader(new zip.BlobReader(output)).getEntries();
			if (copy.compressionMethod != (passThrough ? 8 : 0) || await copy.getData(new zip.TextWriter()) != TEXT_CONTENT) {
				throw new Error("unexpected compression method or content after switching modes");
			}
			const bytes = await entry.getUint8Array(readerOptions);
			if (bytes.length != expectedSize || entry.uncompressedSize != originalSize) {
				throw new Error("reading the entry returned the wrong size or changed its imported size");
			}
		}
	}
}

async function testSizes(options) {
	let zipFs = new zip.ZipFS();
	zipFs.addText("text.txt", TEXT_CONTENT);
	const blob = await zipFs.exportBlob(options);
	zipFs = new zip.ZipFS();
	await zipFs.importBlob(blob, { passThrough: true });
	const entry = zipFs.getChildByName("text.txt");
	const compressedSize = entry.data.compressedSize;
	if (entry.uncompressedSize != compressedSize) {
		throw new Error();
	}
	const data = await entry.getData(new zip.Uint8ArrayWriter(), { passThrough: true });
	if (data.length != compressedSize || entry.reader.size != compressedSize || entry.uncompressedSize != compressedSize) {
		throw new Error();
	}
	let lastIndex, lastTotal;
	await zipFs.exportBlob({
		passThrough: true,
		onprogress: (index, total) => {
			lastIndex = index;
			lastTotal = total;
		}
	});
	if (lastIndex != compressedSize || lastTotal != compressedSize) {
		throw new Error();
	}
}
