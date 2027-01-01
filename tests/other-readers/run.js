import { createHash } from "node:crypto";
import { createMutatedArchive } from "./mutate.js";

const DEFAULT_ARCHIVES_LENGTH = 30000;
const MAX_CONTROL_ARCHIVES_LENGTH = 1000;
const MAX_REPORTED_ARCHIVES = 10;
const PARALLEL_PROCESSES = 4;
const EMPTY_CONTENT_HASH = getHash(new Uint8Array(0));
const READERS = [
	{ name: "Python", commands: ["python3", "python"], read: (command, folder) => runScript(command, ["-I", getPath("read_zip.py")], folder) },
	{ name: "Java", commands: ["java"], versionOption: "-version", read: (command, folder) => runScript(command, [getPath("ReadZip.java")], folder) },
	{ name: "bsdtar", commands: ["bsdtar"], filenamesOnly: true, read: (command, folder, archives) => runForEach(command, ["-tf"], folder, archives, getLines) },
	{ name: "bsdtar (contents)", commands: ["bsdtar"], contentsOnly: true, read: (command, folder, archives) => runForEach(command, ["-xOf"], folder, archives, getHash) },
	{ name: "unzip (contents)", commands: ["unzip"], versionOption: "-v", contentsOnly: true, read: (command, folder, archives) => runForEach(command, ["-p"], folder, archives, getHash) }
];

// Differences that are not ambiguities of the structure of the zip file, or that are known and accepted
const KNOWN_DIFFERENCES = [
	// without the UTF-8 flag, the readers that support the field use it and the others do not
	{ mutations: [/unicode path/, /(flag bit 11|bitFlag=)/] },
	// zip.js detects the UTF-8 names that are not flagged
	{ mutations: [/filename: (decomposed|BOM)/, /(flag bit 11|bitFlag=)/] },
	// Windows is known to write 0 disks, and bsdtar reads the local headers instead of the directory in this case
	{ reader: "bsdtar", mutations: [/^locator disksLength=0$/] },
	// bsdtar lists the names in a displayable form
	{ reader: "bsdtar", mutations: [/filename: (backslash|control|not UTF-8|decomposed|BOM)/] },
	// bsdtar reads the entries in the order of their data
	{ reader: "bsdtar (contents)", mutations: [/^directory entries: swapped$/] },
	{ reader: "bsdtar (contents)", mutations: [/^locator disksLength=0$/] },
	// unzip displays the data of a directory, but does not extract it
	{ reader: "unzip (contents)", mutations: [/^(directory with data|.*filename: directory)$/] }
];

const { libraryPath, seed, archivesLength } = getArguments();
const zip = await import(libraryPath);
zip.configure({ useWebWorkers: false });
if (seed) {
	await showArchive(seed);
} else {
	await compareReaders();
}

async function compareReaders() {
	const readers = await getInstalledReaders();
	if (!readers.length) {
		throw new Error("no other reader is installed");
	}
	const folder = await Deno.makeTempDir({ prefix: "zip-js-other-readers-" });
	const acceptedArchives = [];
	const controlArchives = [];
	for (let seed = 1; seed <= archivesLength; seed++) {
		const archive = createMutatedArchive(seed);
		const { entries, contentsHash, error } = await readArchive(archive.array, "strict");
		if (entries) {
			acceptedArchives.push({ ...archive, entries, contentsHash });
		} else if (error.message == zip.ERR_AMBIGUOUS_ARCHIVE && controlArchives.length < MAX_CONTROL_ARCHIVES_LENGTH) {
			const { entries, contentsHash } = await readArchive(archive.array, "balanced");
			if (entries) {
				controlArchives.push({ ...archive, entries, contentsHash });
			}
		}
	}
	console.log(`${archivesLength} zip files, ${acceptedArchives.length} accepted in strict mode`);
	const archives = [...acceptedArchives, ...controlArchives];
	await Promise.all(archives.map(({ seed, array }) => Deno.writeFile(`${folder}/${seed}.zip`, array)));
	const results = await Promise.all(readers.map(({ read, command }) => read(command, folder, archives)));
	let failed = false;
	readers.forEach((reader, index) => {
		const { name } = reader;
		const isDifferent = ({ seed, entries, contentsHash }) => isReadDifferently(entries, contentsHash, results[index][seed], reader);
		const differentArchives = acceptedArchives.filter(archive => isDifferent(archive) && !isKnownDifference(name, archive));
		const readLength = acceptedArchives.filter(({ seed }) => Array.isArray(results[index][seed])).length;
		// the reader must find differences in the archives that strict mode rejects, otherwise finding none in the
		// archives that it accepts does not prove anything
		const controlLength = controlArchives.filter(isDifferent).length;
		console.log(`${name}: ${readLength} read, ${differentArchives.length} read differently (control: ${controlLength} of ${controlArchives.length})`);
		if (!controlLength) {
			failed = true;
			console.log("  no difference found in the control zip files");
		}
		if (differentArchives.length) {
			failed = true;
			differentArchives.sort((archive, otherArchive) => archive.mutations.length - otherArchive.mutations.length);
			for (const { seed, mutations, entries } of differentArchives.slice(0, MAX_REPORTED_ARCHIVES)) {
				console.log(`  seed ${seed}: ${mutations.join(" + ")}\n    zip.js: ${formatEntries(entries)}\n    ${name}: ${reader.contentsOnly ? "other contents" : formatEntries(results[index][seed])}`);
			}
		}
	});
	await Deno.remove(folder, { recursive: true });
	if (failed) {
		console.log("\nrun the script with --seed=<number> to write a zip file and see how zip.js reads it");
		Deno.exit(1);
	}
}

async function showArchive(seed) {
	const { array, mutations } = createMutatedArchive(seed);
	const path = `${await Deno.makeTempDir({ prefix: "zip-js-other-readers-" })}/${seed}.zip`;
	await Deno.writeFile(path, array);
	console.log(`${path}\n${mutations.join(" + ")}`);
	for (const strictness of ["strict", "balanced", "tolerant"]) {
		const { entries, warnings, error } = await readArchive(array, strictness);
		console.log(`${strictness}: ${entries ? formatEntries(entries) + " " + warnings.join() : error.message + " " + (error.reason || "")}`);
	}
}

async function readArchive(array, strictness) {
	const zipReader = new zip.ZipReader(new zip.Uint8ArrayReader(array), { strictness });
	try {
		const entries = [];
		const contentsHash = createHash("sha256");
		for (const entry of await zipReader.getEntries()) {
			const content = entry.directory ? "" : await entry.getData(new zip.Uint8ArrayWriter());
			contentsHash.update(content);
			entries.push([entry.filename, entry.directory ? "directory" : getHash(content)]);
		}
		return { entries, contentsHash: contentsHash.digest("hex"), warnings: zipReader.warnings.map(({ reason }) => reason) };
	} catch (error) {
		return { error };
	}
}

function isReadDifferently(entries, contentsHash, otherEntries, { filenamesOnly, contentsOnly }) {
	// an error is not another interpretation
	if (!Array.isArray(otherEntries)) {
		return false;
	}
	if (contentsOnly) {
		const [otherContentsHash] = otherEntries;
		return contentsHash != otherContentsHash;
	}
	if (filenamesOnly) {
		const getFilenames = entries => JSON.stringify(entries.map(([filename]) => filename.replace(/\/$/, "")).sort());
		return getFilenames(entries) != getFilenames(otherEntries);
	}
	// without a final slash, the other readers read an empty directory as an empty file
	entries = entries.map(([filename, content]) => [filename, content == "directory" && !filename.endsWith("/") ? EMPTY_CONTENT_HASH : content]);
	return JSON.stringify(entries) != JSON.stringify(otherEntries);
}

function isKnownDifference(name, { mutations }) {
	return KNOWN_DIFFERENCES.some(({ reader, mutations: expressions }) => {
		const remainingMutations = [...mutations];
		return (!reader || reader == name) && expressions.every(expression => {
			const index = remainingMutations.findIndex(mutation => expression.test(mutation));
			return index != -1 && remainingMutations.splice(index, 1);
		});
	});
}

async function getInstalledReaders() {
	const readers = [];
	for (const reader of READERS) {
		for (const command of reader.commands) {
			try {
				const { success } = await runCommand(command, [reader.versionOption || "--version"]);
				if (success) {
					readers.push({ ...reader, command });
					break;
				}
			} catch {
				// ignored
			}
		}
		if (!readers.some(({ name }) => name == reader.name)) {
			console.log(`${reader.name}: not installed`);
		}
	}
	return readers;
}

async function runScript(command, args, folder) {
	const outputPath = `${folder}/${command}.json`;
	const { success, stderr } = await runCommand(command, [...args, folder, outputPath]);
	if (!success) {
		throw new Error(`${command} failed: ${new TextDecoder().decode(stderr)}`);
	}
	return JSON.parse(await Deno.readTextFile(outputPath));
}

async function runForEach(command, args, folder, archives, getResult) {
	const results = {};
	const remainingArchives = [...archives];
	await Promise.all(new Array(PARALLEL_PROCESSES).fill().map(async () => {
		while (remainingArchives.length) {
			const { seed } = remainingArchives.pop();
			const { success, stdout } = await runCommand(command, [...args, `${folder}/${seed}.zip`]);
			results[seed] = success ? [].concat(getResult(stdout)) : "error";
		}
	}));
	return results;
}

function getLines(output) {
	return new TextDecoder().decode(output).split("\n").slice(0, -1).map(filename => [filename]);
}

function runCommand(command, args) {
	return new Deno.Command(command, { args, stdin: "null", stdout: "piped", stderr: "piped" }).output();
}

function getArguments() {
	const values = Object.fromEntries(Deno.args.map(argument => argument.replace(/^--/, "").split("=")));
	return {
		libraryPath: values.library ? new URL(values.library, `file://${Deno.cwd()}/`).href : new URL("../../index.js", import.meta.url).href,
		seed: Number(values.seed || 0),
		archivesLength: Number(values.count || DEFAULT_ARCHIVES_LENGTH)
	};
}

function getPath(filename) {
	return new URL(filename, import.meta.url).pathname;
}

function getHash(array) {
	return createHash("sha256").update(array).digest("hex");
}

function formatEntries(entries) {
	return JSON.stringify(entries.map(([filename, content]) => content == "directory" ? [filename, content] : filename));
}
