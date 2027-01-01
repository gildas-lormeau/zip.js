// Generates random uses of ZipWriter. The same seed always gives the same options.

const SEED_MULTIPLIER = 7919;
const DEFAULT_DATE = new Date("2024-02-03T04:05:06.000Z");
const OPTION_DENSITIES = [.08, .2, .4];
const OPTIONS = {
	level: [0, 1, 6, 9],
	bufferedWrite: [true, false],
	keepOrder: [true, false],
	encryptionStrength: [1, 2, 3],
	zipCrypto: [true, false],
	lastAccessDate: [new Date("2021-01-01T00:00:00.000Z")],
	creationDate: [new Date("2019-01-01T00:00:00.000Z")],
	extendedTimestamp: [true, false],
	ntfsTimestamp: [true, false],
	dataDescriptor: [true, false],
	dataDescriptorSignature: [true, false],
	msDosCompatible: [true, false],
	// the attributes of a directory are not used here, ZipWriter#add() rejects them on a file that holds data
	externalFileAttributes: [0, 0x20, 0x81a40000, 0x81ed0001],
	internalFileAttributes: [0, 1],
	msdosAttributesRaw: [0, 1, 0x21],
	msdosAttributes: [{ readOnly: true }, { hidden: true, archive: true }],
	uid: [0, 501, 70000],
	gid: [0, 20],
	unixMode: [0, 0o644, 0o755, 0o7777],
	setuid: [true, false],
	setgid: [true, false],
	sticky: [true, false],
	unixExtraFieldType: ["infozip", "unix"],
	zip64: [true, false],
	useUnicodeFileNames: [true, false],
	useCompressionStream: [true, false],
	version: [20, 45],
	versionMadeBy: [20, 0x31e]
};
const WRITER_OPTIONS = {
	usdz: [true]
};
const ENTRY_OPTIONS = {
	comment: ["comment", "é"],
	executable: [true, false],
	extraField: [new Map([[0x9999, new Uint8Array([1, 2, 3])]])]
};
const COPY_OPTIONS = {
	dataDescriptor: [true, false],
	lastModDate: [new Date("2001-02-03T04:05:06.000Z")],
	comment: ["copied"],
	zip64: [true, false],
	level: [0, 9]
};
const DATES = [DEFAULT_DATE, new Date("1975-01-01T00:00:00.000Z"), new Date("2109-05-05T00:00:00.000Z"), new Date("2024-07-01T10:00:01.123Z")];
const PASSWORDS = ["password", "pässwörd"];
const CONTENT_LENGTHS = [0, 1, 100, 70000];
const FILENAMES = ["a", "é", "dir/b"];

export { createScenario, createContent };

function createScenario(seed) {
	const random = createRandom(seed * SEED_MULTIPLIER);
	const pick = array => array[Math.floor(random() * array.length)];
	const pickOptions = (options, density) => Object.fromEntries(Object.entries(options)
		.filter(() => random() < density)
		.map(([name, values]) => [name, pick(values)]));
	const password = pick(PASSWORDS);
	const withWriterOptions = random() < .2;
	const writerOptions = withWriterOptions ? { ...pickOptions(OPTIONS, .15), ...pickOptions(WRITER_OPTIONS, .3) } : {};
	const entries = [];
	const entriesLength = pick([1, 1, 2, 3]);
	for (let index = 0; index < entriesLength; index++) {
		const directory = random() < .12;
		const density = pick(OPTION_DENSITIES);
		const options = { lastModDate: pick(DATES), ...pickOptions(OPTIONS, density), ...pickOptions(ENTRY_OPTIONS, density) };
		if (random() < .3) {
			options.password = password;
		}
		entries.push({
			filename: pick(FILENAMES) + index + (directory ? "/" : ".txt"),
			directory,
			contentLength: directory ? 0 : pick(CONTENT_LENGTHS),
			stream: !directory && random() < .3,
			options
		});
	}
	return {
		password,
		writerOptions,
		entries,
		comment: pick(["", "", "comment of the archive"]),
		// the entries are added without waiting for the previous one
		parallel: random() < .3,
		volumeLength: random() < .1 ? pick([300, 5000]) : undefined,
		copy: {
			passThrough: pick([true, true, "compressed", undefined]),
			options: pickOptions(COPY_OPTIONS, .25)
		}
	};
}

function createContent(index, length) {
	const random = createRandom(index + 1);
	const content = new Uint8Array(length);
	for (let offset = 0; offset < length; offset++) {
		content[offset] = random() < .7 ? 97 : random() * 256;
	}
	return content;
}

function createRandom(seed) {
	return () => {
		seed = (seed + 0x6D2B79F5) | 0;
		let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};
}
