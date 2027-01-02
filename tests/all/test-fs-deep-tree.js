import * as zip from "../zip-lib.js";

const TEXT_CONTENT = "content";
const DEPTH = 5000;

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	try {
		// a deeply nested tree, as produced by a single hostile entry name,
		// must be exportable without exhausting the call stack
		const filename = "a/".repeat(DEPTH) + "f.txt";
		const blobWriter = new zip.BlobWriter("application/zip");
		const zipWriter = new zip.ZipWriter(blobWriter);
		await zipWriter.add(filename, new zip.TextReader(TEXT_CONTENT));
		await zipWriter.close();
		const fs = new zip.ZipFS();
		await fs.importBlob(await blobWriter.getData());
		const exportedBlob = await fs.exportBlob();
		const importedFs = new zip.ZipFS();
		await importedFs.importBlob(exportedBlob);
		const fileEntry = importedFs.find(filename);
		if (!fileEntry || await fileEntry.getText() != TEXT_CONTENT) {
			throw new Error();
		}
		const clone = importedFs.root.clone(true);
		clone.rename("copy");
		importedFs.move(clone, importedFs.root);
		const copy = importedFs.find("copy/" + filename);
		if (!copy || copy === fileEntry || !copy.isDescendantOf(clone) || await copy.getText() != TEXT_CONTENT) {
			throw new Error("the deep clone must contain an independent copy of the file entry");
		}
		if (importedFs.isPasswordProtected() || !await importedFs.checkPassword("unused")) {
			throw new Error("the deep tree contains only unprotected files");
		}
	} finally {
		await zip.terminateWorkers();
	}
}
