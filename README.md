# grcustomdeleter

Delete GetResponse tags or custom fields by name, with a confirmation prompt.

## Install

```bash
bun install
```

## Run

```bash
bun run index.ts --apiKey <API_KEY> --environment <PL|US|SMB|URL> [--mode tags|customs] [--file file.csv] [names...]
```

## Examples

```bash
bun run index.ts --apiKey "$GR_API_KEY" --environment US tag_one tag_two
bun run index.ts --apiKey "$GR_API_KEY" --environment PL --mode customs --file customs.csv
```

Failed deletes are logged to `failed-tags.csv` or `failed-custom-fields.csv`.
