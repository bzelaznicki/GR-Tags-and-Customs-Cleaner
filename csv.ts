function parseCsvLine(line: string): string[] {
	const fields: string[] = [];
	let current = "";
	let inQuotes = false;

	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (ch === '"') {
			const next = line[i + 1];
			if (inQuotes && next === '"') {
				current += '"';
				i++;
			} else {
				inQuotes = !inQuotes;
			}
			continue;
		}
		if (ch === "," && !inQuotes) {
			fields.push(current);
			current = "";
			continue;
		}
		current += ch;
	}
	fields.push(current);
	return fields.map((f) => f.trim());
}

export async function readTagsFromCsv(filePath: string): Promise<string[]> {
	const content = await Bun.file(filePath).text();
	const lines = content
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter(Boolean);

	if (lines.length === 0) {
		return [];
	}

	const firstRow = parseCsvLine(lines[0]);
	const headerIndex = firstRow.findIndex((value) => {
		const normalized = value.toLowerCase();
		return normalized === "tag" || normalized === "tags" || normalized === "name";
	});

	const dataStartIndex = headerIndex >= 0 ? 1 : 0;
	const columnIndex = headerIndex >= 0 ? headerIndex : 0;

	const tags: string[] = [];
	for (let i = dataStartIndex; i < lines.length; i++) {
		const fields = parseCsvLine(lines[i]);
		const raw = fields[columnIndex]?.trim();
		if (raw) {
			tags.push(raw);
		}
	}

	return tags;
}
