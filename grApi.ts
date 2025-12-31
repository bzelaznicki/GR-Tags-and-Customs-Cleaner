export type GrApiCreds = {
	apiKey: string;
	mailingDomain?: string;
	environment: Endpoint;
}

enum Endpoint {
	PL = "https://api3.getresponse360.pl/v3/",
	US = "https://api3.getresponse360.com/v3/",
	SMB = "https://api.getresponse.com/v3/",
}

export type GrApiTag = {
	tagId: string;
	name: string;
}

export type GrApiCustom = {
	customFieldId: string;
	name: string;
}

export async function getTags(creds: GrApiCreds, tags: string[]) {

	try {
		const headers: Record<string, string> = {
			"Content-Type": "application/json",
			"X-Auth-Token": `api-key ${creds.apiKey}`,
		};

		if (creds.mailingDomain) {
			headers["X-Domain"] = creds.mailingDomain;
		}

		const res = await fetch(`${creds.environment}tags?perPage=1000&fields=tagId,name`, {

			method: "GET",
			headers,

		})
		if (!res.ok) {
			throw new Error(`GetResponse custom fields request failed: ${res.status} ${res.statusText}`)
		}
		const userTags: GrApiTag[] = await res.json() as GrApiTag[]
		const tagsSet = new Set(tags.map((tag) => tag.toLowerCase()))
		return userTags.filter((tag) => tagsSet.has(tag.name.toLowerCase()))

	} catch (err: unknown) {
		throw err
	}
}

export async function getCustoms(creds: GrApiCreds, customs: string[]) {

	try {
		const headers: Record<string, string> = {
			"Content-Type": "application/json",
			"X-Auth-Token": `api-key ${creds.apiKey}`,
		};

		if (creds.mailingDomain) {
			headers["X-Domain"] = creds.mailingDomain;
		}

		const res = await fetch(`${creds.environment}custom-fields?perPage=1000&fields=customFieldId,name`, {

			method: "GET",
			headers,

		})
		if (!res.ok) {
			throw new Error(`GetResponse tags request failed: ${res.status} ${res.statusText}`)
		}
		const userCustoms: GrApiCustom[] = await res.json() as GrApiCustom[]
		const tagsSet = new Set(customs.map((custom) => custom.toLowerCase()))
		return userCustoms.filter((custom) => tagsSet.has(custom.name.toLowerCase()))

	} catch (err: unknown) {
		throw err
	}
}

export async function deleteTags(creds: GrApiCreds, tags: GrApiTag[]) {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		"X-Auth-Token": `api-key ${creds.apiKey}`,
	};

	if (creds.mailingDomain) {
		headers["X-Domain"] = creds.mailingDomain;
	}

	let deleted = 0;
	let failed = 0;
	const failures: GrApiTag[] = [];

	for (const tag of tags) {
		try {
			const res = await fetch(`${creds.environment}tags/${tag.tagId}`, {
				method: "DELETE",
				headers,
			});
			if (!res.ok) {
				const errorText = await res.text().catch(() => "");
				const detail = errorText ? `: ${errorText}` : "";
				console.error(
					`Error deleting tag ${tag.name} (${tag.tagId}): ${res.status} ${res.statusText}${detail}`,
				);
				failed++;
				failures.push(tag);
				continue;
			}
			deleted++;

		} catch (err: unknown) {
			console.error(err instanceof Error ? err.message : "Error deleting tag");
			failed++;
			failures.push(tag);
		}
	}

	console.log(`Deleted: ${deleted}, Failed: ${failed}`);
	return failures;
}

export async function deleteCustoms(creds: GrApiCreds, customs: GrApiCustom[]) {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		"X-Auth-Token": `api-key ${creds.apiKey}`,
	};

	if (creds.mailingDomain) {
		headers["X-Domain"] = creds.mailingDomain;
	}

	let deleted = 0;
	let failed = 0;
	const failures: GrApiCustom[] = [];

	for (const custom of customs) {
		try {
			const res = await fetch(`${creds.environment}custom-fields/${custom.customFieldId}`, {
				method: "DELETE",
				headers,
			});
			if (!res.ok) {
				const errorText = await res.text().catch(() => "");
				const detail = errorText ? `: ${errorText}` : "";
				console.error(
					`Error deleting custom ${custom.name} (${custom.customFieldId}): ${res.status} ${res.statusText}${detail}`,
				);
				failed++;
				failures.push(custom);
				continue;
			}
			deleted++;

		} catch (err: unknown) {
			console.error(err instanceof Error ? err.message : "Error deleting custom");
			failed++;
			failures.push(custom);
		}
	}

	console.log(`Deleted: ${deleted}, Failed: ${failed}`);
	return failures;
}
