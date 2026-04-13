import type { PPPath } from "./types/PathPlanner";
import { convert } from "./convert";
import { parseArgs } from "util";
import { readdirSync, mkdirSync } from "fs";
import { join, basename } from "path";

const { values } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
        input: { type: "string", short: "i" },
        output: { type: "string", short: "o" },
        recursive: { type: "boolean", short: "r" },
    },
});

if (!values.input || !values.output) {
    console.error("Usage:");
    console.error("  Single file:  bun run src/cli.ts -i <input.path> -o <output.json>");
    console.error("  Directory:    bun run src/cli.ts -r -i <input-dir> -o <output-dir>");
    process.exit(1);
}

if (values.recursive) {
    mkdirSync(values.output, { recursive: true });

    const files = readdirSync(values.input).filter(f => f.endsWith(".path"));

    if (files.length === 0) {
        console.error(`No .path files found in ${values.input}`);
        process.exit(1);
    }

    let converted = 0;

    for (const file of files) {
        const inputPath = join(values.input, file);
        const outputName = basename(file, ".path") + ".json";
        const outputPath = join(values.output, outputName);

        try {
            const pp: PPPath = JSON.parse(await Bun.file(inputPath).text());
            const bline = convert(pp);
    
            await Bun.write(outputPath, JSON.stringify(bline, null, 2));
            console.log(`${file} -> ${outputName}`);

            converted++;
        } catch (err) {
            console.error(`Failed to convert ${file}: ${err}`);
        }
    }

    console.log(`\nConverted ${converted}/${files.length} paths: ${values.input} -> ${values.output}`);
} else {
    const pp: PPPath = JSON.parse(await Bun.file(values.input).text());
    const bline = convert(pp);

    await Bun.write(values.output, JSON.stringify(bline, null, 2));
    console.log(`Converted ${values.input} -> ${values.output}`);
}
