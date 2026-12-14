/* global WritableStream */

// Locks the cleanup of `exportFileSystemHandle` when reading an entry fails before its data is
// piped, e.g. on a wrong password: the destination opened for the entry must be aborted and
// unlocked rather than left open with its writer held by the progress wrapper.

import * as zip from "../zip-lib.js";

const PASSWORD = "read-password";
const FILENAME = "lorem.txt";

export { test };

async function test() {
	try {
		const fs = new zip.ZipFS();
		fs.addText(FILENAME, "Lorem ipsum dolor sit amet");
		await checkFilterCleanup(fs);
		await checkWriteFailure(fs);
		const encryptedBlob = await fs.exportBlob({ password: PASSWORD });
		const importedFs = new zip.ZipFS();
		await importedFs.importBlob(encryptedBlob);
		const target = createMockWriteDirectory();
		let caught;
		try {
			await importedFs.exportFileSystemHandle(target.handle, { readerOptions: { password: "wrong" } });
		} catch (error) {
			caught = error;
		}
		if (!caught || caught.message != zip.ERR_INVALID_PASSWORD) {
			throw new Error("expected an invalid password error, got " + (caught && caught.message));
		}
		if (!target.writable) {
			throw new Error("the destination was not opened");
		}
		if (target.writable.locked) {
			throw new Error("the destination is still locked");
		}
		if (target.calls.join() != "abort") {
			throw new Error("unexpected destination calls: " + (target.calls.join() || "none"));
		}
	} finally {
		await zip.terminateWorkers();
	}
}

async function checkFilterCleanup(fs) {
	const listeners = new Set();
	const signal = {
		aborted: false,
		addEventListener(type, listener) {
			if (type == "abort") {
				listeners.add(listener);
			}
		},
		removeEventListener(type, listener) {
			if (type == "abort") {
				listeners.delete(listener);
			}
		}
	};
	const target = createMockWriteDirectory();
	const failure = new Error("filter failed");
	for (const filter of [() => { throw failure; }, async () => { throw failure; }, 1]) {
		let caught;
		try {
			await fs.exportFileSystemHandle(target.handle, { signal, filter });
		} catch (error) {
			caught = error;
		}
		if (!caught || (filter === 1 ? caught.message != zip.ERR_INVALID_FUNCTION_OPTION : caught !== failure)) {
			throw new Error("expected the original filter error");
		}
	}
	if (target.writable) {
		throw new Error("a failed filter opened a destination");
	}
	if (listeners.size) {
		throw new Error("filter failures left " + listeners.size + " abort listeners");
	}
	await fs.exportFileSystemHandle(target.handle, { signal });
	if (listeners.size || !target.calls.includes("close")) {
		throw new Error("reusing the signal after failed exports must work and release the listener");
	}
}

async function checkWriteFailure(fs) {
	const failure = new Error("destination write failed");
	const target = createMockWriteDirectory(failure);
	let caught;
	try {
		await fs.exportFileSystemHandle(target.handle);
	} catch (error) {
		caught = error;
	}
	if (caught !== failure || caught.entryName != FILENAME || target.writable.locked) {
		throw new Error("a failed write must unlock the destination and preserve the original error");
	}
}

function createMockWriteDirectory(failure) {
	const target = { calls: [], writable: null };
	target.handle = {
		async getFileHandle() {
			return {
				async createWritable() {
					target.writable = new WritableStream({
						write() {
							target.calls.push("write");
							if (failure) {
								throw failure;
							}
						},
						close() {
							target.calls.push("close");
						},
						abort() {
							target.calls.push("abort");
						}
					});
					return target.writable;
				}
			};
		}
	};
	return target;
}
