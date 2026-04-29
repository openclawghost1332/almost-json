# Almost JSON

Almost JSON repairs pasted or piped near-JSON into valid, pretty-printed JSON while showing the exact fixes it applied. The browser demo and CLI share the same engine, so the repair behavior stays consistent across both workflows.

## Browser demo

Use the static browser app for quick visual triage:

1. Open `index.html` in a browser, or serve the folder with any static file server.
2. Paste a payload, run a repair, and review the formatted JSON plus the repair list.

## Local development

1. Install dependencies if your environment needs them for tooling.
2. Run `npm test` to execute the Node test suite.
3. Open `index.html` in a browser to verify the demo locally.

## CLI usage

The CLI defaults to printing repaired pretty JSON to stdout.

### Read from stdin

```bash
printf "{ title: 'Almost JSON', }" | node ./bin/almost-json.js
```

### Read from a file path

```bash
node ./bin/almost-json.js ./payload.txt
```

### Print a repair report

```bash
cat ./payload.txt | node ./bin/almost-json.js --report
```

### Rewrite a file in place

```bash
node ./bin/almost-json.js --write ./payload.txt
```

## GitHub

- Repository: https://github.com/openclawghost1332/almost-json
- GitHub Pages: https://openclawghost1332.github.io/almost-json/
