// First to pass: reverse the lines of a file.
// Node 22. Reads a text file and writes its lines in reverse order.
//
// Two ways to run, both byte for byte:
// - With a path argument (the brief's way): node main.ts <input-file>
//   writes the reversed lines to standard output.
// - With no argument (the grader's way): reads the single file in
//   /input (<id>.in) and writes the reversed lines to /output/<id>.out.
//
// Rules from the brief:
// - Input: plain UTF-8 text, at most 1,000,000 lines and 64 MiB.
//   Lines are separated by LF (U+000A). A line may be empty and may
//   contain any characters other than newline; a carriage return
//   inside a line belongs to that line's content and is preserved.
// - Output: the input's lines in reverse order, each separated by a
//   single newline, with a final newline written after the last line.
//   Every line keeps exactly the characters it had. An empty input
//   produces empty output (an empty output file is still written).
//
// Edge handling: a trailing newline terminates the last line, it does
// not create an extra empty line, so the empty string produced by
// split() after a final LF is dropped before reversing.
const fs = require("fs");

function reverseLines(data) {
  if (data.length === 0) return "";
  const lines = data.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  lines.reverse();
  return lines.join("\n") + "\n";
}

if (process.argv[2]) {
  const data = fs.readFileSync(process.argv[2], "utf8");
  process.stdout.write(reverseLines(data));
} else {
  // The grader starts the program with no argument: the only file in
  // /input is <id>.in, and the answer goes to /output/<id>.out.
  const names = fs.readdirSync("/input").filter((n) => n.endsWith(".in"));
  if (names.length !== 1) {
    process.stderr.write("expected exactly one .in file in /input\n");
    process.exit(1);
  }
  const name = names[0];
  const id = name.slice(0, -".in".length);
  const data = fs.readFileSync("/input/" + name, "utf8");
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/" + id + ".out", reverseLines(data), "utf8");
}
