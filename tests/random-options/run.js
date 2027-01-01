import { createHash } from "node:crypto";
import { createScenario, createContent } from "./generate.js";
import { checkScenario } from "./check.js";

const DEFAULT_SCENARIOS_LENGTH = 1500;
const MAX_REPORTED_PROBLEMS = 20;
const PARALLEL_PROCESSES = 4;
const CONTROL_NAME = "control.zip";
const TOOLS = [
	{ name: "7-Zip", commands: ["7zz", "7z"], versionOption: "i", aes: true, getArguments: (path, password) => ["t", "-p" + password, path] },
	{ name: "unzip", commands: ["unzip"], versionOption: "-v", getArguments: (path, password) => ["-tqq", "-P", password, path] },
	{ name: "Python", commands: ["python3", "python"], versionOption: "--version", script: "check_zip.py" }
];

const { libraryPath, seed: selectedSeed, scenariosLength } = getArguments();
const zip = await import(libraryPath);
zip.configure({ useWebWorkers: false });
if (selectedSeed) {
	const scenario = createScenario(selectedSeed);
	const { volumes, problems } = await checkScenario(zip, scenario);
	const folder = await Deno.makeTempDir({ prefix: "zip-js-random-options-" });
	await Promise.all((volumes || []).map((volume, index) => Deno.writeFile(`${folder}/${selectedSeed}${volumes.length > 1 ? "." + (index + 1) : ""}.zip`, volume)));
	console.log(`${folder}\n${formatScenario(scenario)}\n${problems.join("\n") || "no problem"}`);
} else {
	await checkScenarios();
}

async function checkScenarios() {
	const tools = await getInstalledTools();
	const folder = await Deno.makeTempDir({ prefix: "zip-js-random-options-" });
	const archives = [];
	const failures = new Map();
	let refusedLength = 0;
	const addFailure = (problem, seed) => failures.set(problem, [...(failures.get(problem) || []), seed]);
	for (let seed = 1; seed <= scenariosLength; seed++) {
		const scenario = createScenario(seed);
		const { refused, volumes, problems } = await checkScenario(zip, scenario);
		refusedLength += refused ? 1 : 0;
		problems.forEach(problem => addFailure(problem, seed));
		if (volumes && volumes.length == 1) {
			archives.push({ seed, name: `${seed}.zip`, password: scenario.password, aes: hasAES(scenario), entries: getContentHashes(scenario) });
			await Deno.writeFile(`${folder}/${seed}.zip`, volumes[0]);
		}
	}
	console.log(`${scenariosLength} uses of ZipWriter, ${refusedLength} refused with an expected error`);
	// the tools must reject a damaged zip file, otherwise accepting the other ones does not prove anything
	await Deno.writeFile(`${folder}/${CONTROL_NAME}`, await createDamagedArchive());
	archives.push({ name: CONTROL_NAME, password: "", aes: false, entries: { "file.txt": "" } });
	await Deno.writeTextFile(`${folder}/index.json`, JSON.stringify(archives));
	for (const tool of tools) {
		const checkedArchives = archives.filter(({ aes }) => tool.aes || !aes);
		const errors = tool.script ? await runScript(tool, folder) : await runTool(tool, folder, checkedArchives);
		if (!errors[CONTROL_NAME]) {
			addFailure(`${tool.name} accepts a damaged zip file`);
		}
		delete errors[CONTROL_NAME];
		console.log(`${tool.name}: ${checkedArchives.length - 1} zip files, ${Object.keys(errors).length} rejected`);
		for (const [name, error] of Object.entries(errors)) {
			addFailure(`${tool.name}: ${error.replace(/'.*'/, "")}`, Number(name.replace(".zip", "")));
		}
	}
	await Deno.remove(folder, { recursive: true });
	if (failures.size) {
		await reportFailures(failures);
		Deno.exit(1);
	}
	console.log("no problem");
}

async function reportFailures(failures) {
	console.log(`\n${failures.size} problems`);
	for (const [problem, seeds] of [...failures].slice(0, MAX_REPORTED_PROBLEMS)) {
		const [seed] = seeds;
		console.log(`\n${problem} (${seeds.length} times)`);
		if (seed) {
			console.log(`  seed ${seed}: ${formatScenario(await simplify(createScenario(seed), problem))}`);
		}
	}
	console.log("\nrun the script with --seed=<number> to write the zip file of a seed");
}

// Removes the options that are not needed to reproduce a problem found by zip.js
async function simplify(scenario, problem) {
	const isReproduced = async scenario => (await checkScenario(zip, scenario)).problems.includes(problem);
	if (!await isReproduced(scenario)) {
		return scenario;
	}
	let simplified = true;
	while (simplified) {
		simplified = false;
		for (const candidate of getSimplerScenarios(scenario)) {
			if (await isReproduced(candidate)) {
				scenario = candidate;
				simplified = true;
				break;
			}
		}
	}
	return scenario;
}

function getSimplerScenarios(scenario) {
	const scenarios = [];
	const without = (object, name) => Object.fromEntries(Object.entries(object).filter(([key]) => key != name));
	const { entries, writerOptions, copy } = scenario;
	if (entries.length > 1) {
		entries.forEach((_, index) => scenarios.push({ ...scenario, entries: entries.filter((_, otherIndex) => otherIndex != index) }));
	}
	["comment", "parallel", "volumeLength"].filter(name => scenario[name]).forEach(name => scenarios.push({ ...scenario, [name]: undefined }));
	Object.keys(writerOptions).forEach(name => scenarios.push({ ...scenario, writerOptions: without(writerOptions, name) }));
	Object.keys(copy.options).forEach(name => scenarios.push({ ...scenario, copy: { ...copy, options: without(copy.options, name) } }));
	entries.forEach((entry, index) => {
		const replaceEntry = properties => scenarios.push({ ...scenario, entries: entries.with(index, { ...entry, ...properties }) });
		Object.keys(entry.options).filter(name => name != "lastModDate").forEach(name => replaceEntry({ options: without(entry.options, name) }));
		if (entry.stream) {
			replaceEntry({ stream: false });
		}
		if (entry.contentLength > 100) {
			replaceEntry({ contentLength: 100 });
		}
	});
	return scenarios;
}

function hasAES({ writerOptions, entries }) {
	return entries.some(({ directory, options }) => !directory && options.password && !(options.zipCrypto ?? writerOptions.zipCrypto));
}

function getContentHashes({ entries }) {
	return Object.fromEntries(entries.map(({ filename, contentLength }, index) =>
		[filename, createHash("sha256").update(createContent(index, contentLength)).digest("hex")]));
}

async function createDamagedArchive() {
	const zipWriter = new zip.ZipWriter(new zip.Uint8ArrayWriter());
	await zipWriter.add("file.txt", new zip.TextReader("content of the file"), { level: 0 });
	const archive = await zipWriter.close();
	archive[archive.indexOf("c".charCodeAt(0), 38)] ^= 1;
	return archive;
}

async function getInstalledTools() {
	const tools = [];
	for (const tool of TOOLS) {
		for (const command of tool.commands) {
			try {
				await runCommand(command, [tool.versionOption]);
				tools.push({ ...tool, command });
				break;
			} catch {
				// ignored
			}
		}
		if (!tools.some(({ name }) => name == tool.name)) {
			console.log(`${tool.name}: not installed`);
		}
	}
	return tools;
}

async function runScript({ command, script }, folder) {
	const outputPath = `${folder}/${script}.json`;
	const { success, stderr } = await runCommand(command, ["-I", new URL(script, import.meta.url).pathname, folder, outputPath]);
	if (!success) {
		throw new Error(`${script} failed: ${new TextDecoder().decode(stderr)}`);
	}
	return JSON.parse(await Deno.readTextFile(outputPath));
}

async function runTool({ command, getArguments }, folder, archives) {
	const errors = {};
	const remainingArchives = [...archives];
	await Promise.all(new Array(PARALLEL_PROCESSES).fill().map(async () => {
		while (remainingArchives.length) {
			const { name, password } = remainingArchives.pop();
			const { success, stdout, stderr } = await runCommand(command, getArguments(`${folder}/${name}`, password || "-"));
			if (!success) {
				const output = new TextDecoder().decode(stdout) + new TextDecoder().decode(stderr);
				const errorLine = output.split("\n").find(line => /error|warning|incorrect|cannot|bad/i.test(line)) || "error";
				errors[name] = errorLine.replace(/\S*\/\S*/g, "").split(" : ")[0].trim().slice(0, 80);
			}
		}
	}));
	return errors;
}

function runCommand(command, args) {
	return new Deno.Command(command, { args, stdin: "null", stdout: "piped", stderr: "piped" }).output();
}

function getArguments() {
	const values = Object.fromEntries(Deno.args.map(argument => argument.replace(/^--/, "").split("=")));
	return {
		libraryPath: values.library ? new URL(values.library, `file://${Deno.cwd()}/`).href : new URL("../../index.js", import.meta.url).href,
		seed: Number(values.seed || 0),
		scenariosLength: Number(values.count || DEFAULT_SCENARIOS_LENGTH)
	};
}

function formatScenario({ writerOptions, entries, comment, parallel, volumeLength, copy }) {
	const format = object => JSON.stringify(object, (_, value) => value instanceof Map ? "Map" : value);
	return [
		`writer ${format({ ...writerOptions, parallel, volumeLength, comment: comment || undefined })}`,
		...entries.map(({ filename, contentLength, stream, options }) => `${filename} (${contentLength} bytes${stream ? ", stream" : ""}) ${format(options)}`),
		`copy ${format({ passThrough: copy.passThrough, ...copy.options })}`
	].join("\n    ");
}
