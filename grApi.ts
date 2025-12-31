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
			throw new Error(`GetResponse tags request failed: ${res.status} ${res.statusText}`)
		}
		const userTags: GrApiTag[] = await res.json() as GrApiTag[]
		const tagsSet = new Set(tags.map((tag) => tag.toLowerCase()))
		return userTags.filter((tag) => tagsSet.has(tag.name.toLowerCase()))

	} catch (err: unknown) {
		throw err
	}
}
