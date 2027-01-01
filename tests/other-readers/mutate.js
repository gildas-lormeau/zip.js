// Applies random changes to the model of a valid zip file. The same seed always gives the same zip file.

import {
	build, createModel, createEntry, createHiddenRecords, insertHiddenArchive, concat, encode, crc32, uint32, uint64,
	DATA_DESCRIPTOR_SIGNATURE, END_OF_CENTRAL_DIR_SIGNATURE, ZIP64_LOCATOR_SIGNATURE, END_OF_CENTRAL_DIR_LENGTH
} from "./build.js";

const MAX_16_BITS = 0xFFFF;
const MAX_32_BITS = 0xFFFFFFFF;
const SEED_MULTIPLIER = 7919;
const DATA_DESCRIPTOR_FLAG = 0x08;
const ZIP64_EXTRA_FIELD = 0x0001;
const UNICODE_PATH_EXTRA_FIELD = 0x7075;
const UNICODE_COMMENT_EXTRA_FIELD = 0x6375;
const UNKNOWN_EXTRA_FIELD = 0x9999;

const SATURATED_END = { diskFilesLength: MAX_16_BITS, filesLength: MAX_16_BITS, directoryLength: MAX_32_BITS, directoryOffset: MAX_32_BITS };
const FIELD_WIDTHS = { version: 2, bitFlag: 2, compressionMethod: 2, date: 4, crc32: 4, compressedSize: 4, uncompressedSize: 4 };
const CENTRAL_FIELD_WIDTHS = { versionMadeBy: 2, diskNumber: 2, internalAttributes: 2, offset: 4 };
const END_FIELDS = {
	diskNumber: [0, 2], directoryDiskNumber: [0, 2], diskFilesLength: [2, 2], filesLength: [2, 2], directoryLength: [102, 4], directoryOffset: [110, 4]
};
const ZIP64_FIELDS = {
	length: 44, version: 45, diskNumber: 0, directoryDiskNumber: 0, diskFilesLength: 2, filesLength: 2, directoryLength: 102, directoryOffset: 110
};
const EXTERNAL_ATTRIBUTES = [0x10, 0x41ed0010, 0xa1ff0000, 0x81a40000];
const FLAG_BITS = [0, 1, 2, 3, 3, 3, 4, 5, 6, 11, 11, 13, 15];
const FILENAMES = {
	nul: encode("a.txt\0.exe"),
	parent: encode("../x.txt"),
	absolute: encode("/x.txt"),
	backslash: encode("d\\x.txt"),
	"upper case": encode("A.TXT"),
	directory: encode("b.txt/"),
	empty: encode(""),
	decomposed: encode("e\u0301.txt"),
	dot: encode("./b.txt"),
	"double slash": encode("d//x.txt"),
	control: encode("x\n.txt"),
	"not UTF-8": new Uint8Array([0xe9, 0x2e, 0x74]),
	BOM: encode("\ufeffx.txt")
};
const HIDDEN_RECORDS = {
	directory: { directory: true },
	"moved directory": { directory: true, moved: true },
	zip64: { zip64: true },
	"zip64 and locator": { zip64: true, locator: true },
	end: { end: true },
	"zip64, locator and end": { zip64: true, locator: true, end: true },
	"directory and zip64": { directory: true, zip64: true },
	"directory, zip64 and locator": { directory: true, zip64: true, locator: true },
	"directory and end": { directory: true, end: true },
	"directory, zip64, locator and end": { directory: true, zip64: true, locator: true, end: true }
};

const otherArchive = build(createModel([createEntry("hidden.txt", "hidden content")]));
const otherDirectoryOffset = otherArchive.length - END_OF_CENTRAL_DIR_LENGTH - 56;
const BLOBS = {
	text: encode("JUNKJUNK"),
	zeros: new Uint8Array(7),
	archive: otherArchive,
	"local entry": otherArchive.slice(0, otherDirectoryOffset),
	directory: otherArchive.slice(otherDirectoryOffset, -END_OF_CENTRAL_DIR_LENGTH),
	"directory and end": otherArchive.slice(otherDirectoryOffset),
	end: otherArchive.slice(-END_OF_CENTRAL_DIR_LENGTH),
	"empty end": concat(uint32(END_OF_CENTRAL_DIR_SIGNATURE), new Uint8Array(END_OF_CENTRAL_DIR_LENGTH - 4)),
	"end signature": uint32(END_OF_CENTRAL_DIR_SIGNATURE),
	"empty locator": concat(uint32(ZIP64_LOCATOR_SIGNATURE), new Uint8Array(16))
};

const MUTATIONS = {
	field({ pick, getSides, entry, interesting }) {
		const { where, sides } = getSides();
		const name = pick(Object.keys(FIELD_WIDTHS));
		const value = interesting(entry.central[name], FIELD_WIDTHS[name]);
		sides.forEach(side => side[name] = value);
		return `${where} ${name}=${formatValue(value)}`;
	},
	flag({ pick, getSides }) {
		const { where, sides } = getSides();
		const bit = pick(FLAG_BITS);
		sides.forEach(side => side.bitFlag ^= 1 << bit);
		return `${where} flag bit ${bit}`;
	},
	centralField({ pick, entry, interesting }) {
		const name = pick(Object.keys(CENTRAL_FIELD_WIDTHS));
		entry.central[name] = interesting(entry.central[name] ?? 70, CENTRAL_FIELD_WIDTHS[name]);
		return `central ${name}=${formatValue(entry.central[name])}`;
	},
	attributes({ pick, entry }) {
		entry.central.externalAttributes = pick(EXTERNAL_ATTRIBUTES);
		return `external attributes=${entry.central.externalAttributes.toString(16)}`;
	},
	filename({ pick, getSides }) {
		const { where, sides } = getSides();
		const name = pick(Object.keys(FILENAMES));
		sides.forEach(side => side.filename = FILENAMES[name]);
		return `${where} filename: ${name}`;
	},
	sameFilename({ model }) {
		model.entries[1].local.filename = model.entries[1].central.filename = model.entries[0].central.filename;
		return "same filename";
	},
	unicodePath({ pick, getSides, random }) {
		const { where, sides } = getSides();
		const obsolete = random() < .3;
		const version = pick([1, 1, 1, 2]);
		sides.forEach(side => side.extraField.push({
			type: UNICODE_PATH_EXTRA_FIELD,
			data: concat(new Uint8Array([version]), uint32(obsolete ? 1 : crc32(side.filename)), encode("other.txt"))
		}));
		return `${where} unicode path${obsolete ? " (obsolete)" : ""}`;
	},
	unicodeComment({ getSides }) {
		const { where, sides } = getSides();
		sides.forEach(side => side.extraField.push({
			type: UNICODE_COMMENT_EXTRA_FIELD,
			data: concat(new Uint8Array([1]), uint32(crc32(new Uint8Array(0))), encode("comment"))
		}));
		return `${where} unicode comment`;
	},
	zip64ExtraField({ pick, getSides, random, entry: { local, central } }) {
		const { where } = getSides();
		const saturated = pick([[], ["uncompressedSize"], ["compressedSize"], ["uncompressedSize", "compressedSize"], ["offset"], ["uncompressedSize", "compressedSize", "offset"]]);
		const complete = random() < .3;
		const delta = pick([0, 0, 1]);
		const sizes = { uncompressedSize: central.uncompressedSize + delta, compressedSize: central.compressedSize };
		if (where != "local") {
			central.extraField.push({
				type: ZIP64_EXTRA_FIELD,
				data: offset => concat(...["uncompressedSize", "compressedSize", "offset"]
					.filter(name => complete || saturated.includes(name))
					.map(name => uint64(name == "offset" ? offset : sizes[name])))
			});
			saturated.forEach(name => central[name] = MAX_32_BITS);
		}
		if (where != "central") {
			local.extraField.push({ type: ZIP64_EXTRA_FIELD, data: concat(uint64(sizes.uncompressedSize), uint64(sizes.compressedSize)) });
			saturated.filter(name => name != "offset").forEach(name => local[name] = MAX_32_BITS);
		}
		return `${where} zip64 extra field (${saturated.join()}${complete ? ", complete" : ""}${delta ? ", wrong size" : ""})`;
	},
	extraField({ pick, getSides, random }) {
		const { where, sides } = getSides();
		const [name, field] = pick([
			["unknown", { type: UNKNOWN_EXTRA_FIELD, data: encode("abcd") }],
			["too long", { type: UNKNOWN_EXTRA_FIELD, data: encode("abcd"), length: 9 }],
			["too short", { type: UNKNOWN_EXTRA_FIELD, data: encode("abcdefgh"), length: 2 }],
			["AES", { type: 0x9901, data: new Uint8Array([2, 0, 65, 69, 3, 8, 0]) }],
			["archive", { type: UNKNOWN_EXTRA_FIELD, data: otherArchive }],
			["truncated zip64", { type: ZIP64_EXTRA_FIELD, data: new Uint8Array([1, 2]) }]
		]);
		const method = random() < .5 ? "push" : "unshift";
		sides.forEach(side => side.extraField[method](field));
		return `${where} extra field: ${name}`;
	},
	dataDescriptor({ pick, random, entry }) {
		const kind = pick(["signature", "no signature", "64 bits", "wrong crc32", "wrong size"]);
		const { local, central } = entry;
		const uintSize = kind == "64 bits" ? uint64 : uint32;
		entry.dataDescriptor = concat(kind == "no signature" ? new Uint8Array(0) : uint32(DATA_DESCRIPTOR_SIGNATURE),
			uint32(kind == "wrong crc32" ? 1 : central.crc32), uintSize(central.compressedSize + (kind == "wrong size" ? 1 : 0)), uintSize(central.uncompressedSize));
		local.bitFlag |= DATA_DESCRIPTOR_FLAG;
		central.bitFlag |= DATA_DESCRIPTOR_FLAG;
		if (random() < .6) {
			local.crc32 = local.compressedSize = local.uncompressedSize = 0;
		}
		return `data descriptor: ${kind}`;
	},
	localSizes({ pick, entry: { local, central } }) {
		const kind = pick(["no values", "other values"]);
		const described = pick([true, false]);
		if (described) {
			local.bitFlag |= DATA_DESCRIPTOR_FLAG;
			central.bitFlag |= DATA_DESCRIPTOR_FLAG;
		}
		for (const name of ["crc32", "compressedSize", "uncompressedSize"]) {
			local[name] = kind == "no values" ? 0 : pick([0, 1, local[name], local[name]]);
		}
		return `local sizes: ${kind}${described ? ", data descriptor flag" : ""}`;
	},
	insertedData({ pick, model, entry }) {
		const name = pick(Object.keys(BLOBS));
		const [place, target, property] = pick([
			["before the archive", model, "prepended"],
			["before an entry", entry, "before"],
			["before the directory", model, "beforeDirectory"],
			["after the directory", model, "afterDirectory"],
			["after the archive", model, "appended"],
			["in the comment", model, "comment"],
			["in the comment", model, "comment"],
			["in an entry comment", entry.central, "comment"]
		]);
		target[property] = BLOBS[name];
		return `${name} ${place}`;
	},
	insertedZip64Data({ pick, model }) {
		const name = pick(Object.keys(BLOBS));
		const place = pick(["extensibleData", "beforeLocator", "afterLocator"]);
		model.zip64 ||= {};
		(place == "extensibleData" ? model.zip64 : model)[place] = BLOBS[name];
		return `${name} in zip64 ${place}`;
	},
	commentLength({ pick, model }) {
		model.end.commentLength = pick([0, 1, 30, MAX_16_BITS]);
		return `comment length=${formatValue(model.end.commentLength)}`;
	},
	listed({ pick, model }) {
		const [name, listed] = pick([["swapped", [1, 0]], ["repeated", [0, 1, 1]], ["first missing", [1]], ["last missing", [0]]]);
		model.listed = listed;
		return `directory entries: ${name}`;
	},
	end({ pick, model, interesting }) {
		const name = pick(Object.keys(END_FIELDS));
		model.end[name] = interesting(...END_FIELDS[name]);
		return `end ${name}=${formatValue(model.end[name])}`;
	},
	zip64({ pick, model }) {
		const saturated = pick([true, false]);
		addZip64(model, saturated);
		return saturated ? "zip64" : "redundant zip64";
	},
	zip64Field({ pick, model, interesting }) {
		const name = pick(Object.keys(ZIP64_FIELDS));
		model.zip64 ||= {};
		model.zip64[name] = interesting(ZIP64_FIELDS[name], 4);
		return `zip64 ${name}=${formatValue(model.zip64[name])}`;
	},
	locator({ pick, model }) {
		const name = pick(["diskNumber", "disksLength", "offset"]);
		model.zip64 ||= {};
		model.locator[name] = pick([0, 1, 2, MAX_32_BITS]);
		return `locator ${name}=${formatValue(model.locator[name])}`;
	},
	data({ pick, random, entry }) {
		const kind = pick(["trailing", "repeated", "truncated"]);
		const { data } = entry;
		entry.data = { trailing: concat(data, encode("TRAIL")), repeated: concat(data, data), truncated: data.slice(0, -1) }[kind];
		if (random() < .8) {
			entry.local.compressedSize = entry.central.compressedSize = entry.data.length;
		}
		return `${kind} data`;
	},
	directory({ pick, model }) {
		const empty = pick([true, false]);
		const entry = createEntry("d/", empty ? "" : "data of a directory");
		entry.central.externalAttributes = pick([0, 0x10]);
		model.listed = [...model.listed, model.entries.push(entry) - 1];
		return empty ? "directory" : "directory with data";
	}
};

export { createMutatedArchive };

function createMutatedArchive(seed) {
	const random = createRandom(seed * SEED_MULTIPLIER);
	const pick = array => array[Math.floor(random() * array.length)];
	const model = createModel();
	const mutations = [];
	const withHiddenArchive = random() < .5;
	if (withHiddenArchive) {
		mutations.push(...hideArchive(model, random, pick));
	}
	const mutationsLength = withHiddenArchive ? pick([0, 0, 0, 1, 1]) : pick([1, 1, 1, 2, 2, 3]);
	for (let index = 0; index < mutationsLength; index++) {
		const entry = pick(model.entries);
		mutations.push(MUTATIONS[pick(Object.keys(MUTATIONS))]({
			random, pick, model, entry,
			interesting: (value, width) => getInterestingValue(pick, value, width),
			getSides: () => {
				const where = pick(["local", "central", "both"]);
				return { where, sides: where == "both" ? [entry.local, entry.central] : [entry[where]] };
			}
		}));
	}
	return { seed, mutations, array: build(model) };
}

// Random changes almost never build a second archive that another reader can find, so it is done on purpose
function hideArchive(model, random, pick) {
	const mutations = [];
	if (random() < .5) {
		model.beforeDirectory = insertHiddenArchive;
	} else {
		model.entries[1].before = insertHiddenArchive;
	}
	const name = pick(Object.keys(HIDDEN_RECORDS));
	const records = createHiddenRecords(HIDDEN_RECORDS[name]);
	const place = pick(["afterDirectory", "extensibleData", "beforeLocator", "afterLocator", "comment", "last entry comment", "locator"]);
	if (["extensibleData", "beforeLocator", "afterLocator", "locator"].includes(place) || (place == "comment" && random() < .5)) {
		addZip64(model, random() < .5);
	}
	if (place == "locator") {
		model.locator.hidden = true;
	} else if (place == "extensibleData") {
		model.zip64.extensibleData = records;
	} else if (place == "last entry comment") {
		model.entries[1].central.comment = records;
	} else {
		model[place] = records;
	}
	mutations.push(place == "locator" ? "locator to a hidden zip64" : `hidden ${name} in ${place}`);
	const disks = pick([undefined, undefined, undefined, "diskNumber", "directoryDiskNumber"]);
	if (disks) {
		model.end[disks] = 1;
		mutations.push(`end ${disks}=1`);
	}
	return mutations;
}

function addZip64(model, saturated) {
	model.zip64 ||= {};
	if (saturated) {
		Object.assign(model.end, SATURATED_END);
	}
}

function getInterestingValue(pick, value, width) {
	const maxValue = width == 2 ? MAX_16_BITS : MAX_32_BITS;
	const values = [0, 1, 2, value + 1, Math.max(0, value - 1), maxValue, maxValue - 1, value ^ 1, value ^ 8, value ^ 0x800, value * 2];
	return Math.min(maxValue, pick(values) >>> 0);
}

function formatValue(value) {
	return value == MAX_16_BITS || value == MAX_32_BITS ? "max" : value;
}

function createRandom(seed) {
	return () => {
		seed = (seed + 0x6D2B79F5) | 0;
		let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};
}
