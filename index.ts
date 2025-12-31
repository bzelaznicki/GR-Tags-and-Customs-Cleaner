import { type GrApiCreds, deleteCustoms, deleteTags, getCustoms, getTags } from "./grApi";
import { parseArgs } from "util";
import { readTagsFromCsv } from "./csv";
import { createInterface } from "readline/promises";
import { writeFile } from "fs/promises";

const endpointMap: Record<string, GrApiCreds["environment"]> = {
	PL: "https://api3.getresponse360.pl/v3/",
	US: "https://api3.getresponse360.com/v3/",
	SMB: "https://api.getresponse.com/v3/",
};

async function main() {
	const { values, positionals } = parseArgs({
		args: Bun.argv,
		options: {
			apiKey: {
				type: "string",
			},
			mailingDomain: {
				type: "string",
			},
			environment: {
				type: "string",
			},
			file: {
				type: "string",
			},
			mode: {
				type: "string",
			},
		},
		strict: true,
		allowPositionals: true,
	});

	if (!values.apiKey) {
		throw new Error("Missing required --apiKey");
	}
	if (!values.environment) {
		throw new Error("Missing required --environment");
	}

	const mode = (values.mode ?? "tags").toLowerCase();
	if (mode !== "tags" && mode !== "customs") {
		throw new Error("Invalid --mode. Use 'tags' or 'customs'.");
	}

	const environment =
		endpointMap[values.environment.toUpperCase()] ??
		(values.environment as GrApiCreds["environment"]);

	const creds: GrApiCreds = {
		apiKey: values.apiKey,
		mailingDomain: values.mailingDomain,
		environment,
	};

	const fileTags = values.file ? await readTagsFromCsv(values.file) : [];
	const combinedTags = [...new Set([...fileTags, ...positionals])];

	if (combinedTags.length === 0) {
		throw new Error("No names provided. Pass names or use --file.");
	}

	const items =
		mode === "customs"
			? await getCustoms(creds, combinedTags)
			: await getTags(creds, combinedTags);

	console.log(
		`Found ${items.length} ${mode === "customs" ? "custom fields" : "tags"}.`,
	);
	const rl = createInterface({ input: process.stdin, output: process.stdout });
	try {
		const answer = await rl.question("Delete them? (y/N): ");
		if (!/^(y|yes)$/i.test(answer.trim())) {
			console.log("Aborted.");
			return;
		}
		if (mode === "customs") {
			const failures = await deleteCustoms(creds, items);
			if (failures.length > 0) {
				const logLines = [
					"name,id",
					...failures.map((custom) => `${custom.name},${custom.customFieldId}`),
				];
				const logFile = "failed-custom-fields.csv";
				await writeFile(logFile, logLines.join("\n") + "\n", "utf8");
				console.log(`Wrote ${failures.length} failures to ${logFile}`);
			}
		} else {
			const failures = await deleteTags(creds, items);
			if (failures.length > 0) {
				const logLines = [
					"name,id",
					...failures.map((tag) => `${tag.name},${tag.tagId}`),
				];
				const logFile = "failed-tags.csv";
				await writeFile(logFile, logLines.join("\n") + "\n", "utf8");
				console.log(`Wrote ${failures.length} failures to ${logFile}`);
			}
		}
	} finally {
		rl.close();
	}
}

await main();
