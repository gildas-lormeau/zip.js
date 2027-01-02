/* global Blob, TransformStream, AbortController */

import * as zip from "../zip-lib.js";
import { readTextFromReadable } from "../stream-helpers.js";

const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat. Ut wisi enim ad minim veniam, quis nostrud exerci tation ullamcorper suscipit lobortis nisl ut aliquip ex ea commodo consequat. Duis autem vel eum iriure dolor in hendrerit in vulputate velit esse molestie consequat, vel illum dolore eu feugiat nulla facilisis at vero eros et accumsan et iusto odio dignissim qui blandit praesent luptatum zzril delenit augue duis dolore te feugait nulla facilisi. Nam liber tempor cum soluta nobis eleifend option congue nihil imperdiet doming id quod mazim placerat facer possim assum. Typi non habent claritatem insitam; est usus legentis in iis qui facit eorum claritatem. Investigationes demonstraverunt lectores legere me lius quod ii legunt saepius. Claritas est etiam processus dynamicus, qui sequitur mutationem consuetudium lectorum. Mirum est notare quam littera gothica, quam nunc putamus parum claram, anteposuerit litterarum formas humanitatis per seacula quarta decima et quinta decima. Eodem modo typi, qui nunc nobis videntur parum clari, fiant sollemnes in futurum.";
const FILENAME = "lorem.txt";

export { test };

async function test() {
	zip.configure({ chunkSize: 128, useWebWorkers: true });
	const sourceFS = new zip.ZipFS();
	sourceFS.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
	let transformStream = new TransformStream();
	const destinationFS = new zip.ZipFS();
	await Promise.all([sourceFS.exportWritable(transformStream.writable), destinationFS.importReadable(transformStream.readable)]);
	const firstEntry = destinationFS.children[0];
	transformStream = new TransformStream();
	const [text] = await Promise.all([readTextFromReadable(transformStream.readable), firstEntry.getWritable(transformStream.writable)]);
	await zip.terminateWorkers();
	if (text != TEXT_CONTENT) {
		throw new Error("unexpected entry content");
	}
	await testUnreadStreams();
	await zip.terminateWorkers();
}

// an operation which stops before reading the stream must leave it available for the next one
async function testUnreadStreams() {
	const error = new Error("stopped");
	const failures = [
		fs => fs.exportBlob({ level: 12 }),
		fs => fs.exportBlob({ lastModDate: 0 }),
		fs => {
			const controller = new AbortController();
			return fs.exportBlob({ signal: controller.signal, onstart: () => controller.abort() });
		},
		fs => fs.exportZip(new FailingWriter(error)),
		(fs, entry) => entry.getData(new FailingWriter(error))
	];
	for (const fail of failures) {
		const fs = new zip.ZipFS();
		const entry = fs.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
		if (!await captureError(() => fail(fs, entry))) {
			throw new Error("expected the operation to fail");
		}
		const importedFS = new zip.ZipFS();
		await importedFS.importBlob(await fs.exportBlob());
		if (await importedFS.find(FILENAME).getText() != TEXT_CONTENT) {
			throw new Error("unexpected content after a failed operation");
		}
		const consumedError = await captureError(() => fs.exportBlob());
		if (!consumedError || consumedError.message != zip.ERR_READABLE_CONSUMED) {
			throw new Error("expected a stream read once to be rejected");
		}
	}
	const fs = new zip.ZipFS();
	fs.addReadable(FILENAME, new Blob([TEXT_CONTENT]).stream());
	const errors = await Promise.all([1, 2].map(() => captureError(() => fs.exportBlob())));
	if (errors[0] || !errors[1] || errors[1].message != zip.ERR_READABLE_CONSUMED) {
		throw new Error("expected only the first of two simultaneous exports to read the stream");
	}
}

async function captureError(operation) {
	try {
		await operation();
	} catch (error) {
		return error;
	}
}

class FailingWriter extends zip.BlobWriter {

	constructor(error) {
		super();
		this.error = error;
	}

	async init() {
		throw this.error;
	}
}