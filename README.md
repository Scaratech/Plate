# Plate
A CLI tool written in Bun + TS to automatically convert [PathPlanner](https://pathplanner.dev/) paths to [BLine](https://edanliahovetsky.github.io/BLine-Docs/) paths

## Usage
```sh
# Setup
git clone https://github.com/scaratech/plate
cd plate
bun i

# Convert a single path
bun run src/cli.ts -i ./PATHPLANNER_PATH.path -o ./BLINE_PATH.json

# Convert multiple paths (directory)
bun run src/cli.ts -r -i ./PATHPLANNER_PATHS/ -o ./BLINE_PATHS/
```