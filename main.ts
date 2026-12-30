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
// - Lines are separated by LF (U+000A). A trailing LF ends the last
//   line, it does not create an extra empty line, so the empty piece
//   split() would leave behind after a final LF is not a line.
// - A carriage return belongs to its line and is preserved, as is
//   every other byte. The file is handled as bytes throughout: no
//   TextDecoder (it would drop a leading byte-order mark), no
//   readline (it would drop a CR before an LF).
// - Output: the input's lines in reverse order, each separated by a
//   single LF, with a final LF after the last line. An empty input
//   produces empty output (an empty output file is still written in
//   grader mode).
const fs = require("fs");

function reverseLines(data) {
  if (data.length === 0) return Buffer.alloc(0);
  // One scan: record where each line starts, in a single flat array.
  // A LF at position i ends the line that started at the previous
  // start; the byte after it starts the next line. A start left over
  // at the end of the file is a last line only when bytes are left.
  // Keeping only starts (one Int32Array, grown as needed) instead of
  // a pair of numbers per line avoids one small array per line: on a
  // file of 1,000,000 lines that is a million objects the collector
  // has to visit, and the rules warn such programs run out of time
  // on the largest files.
  let starts = new Int32Array(1024);
  let n = 0;
  let start = 0;
  let lfCount = 0;
  const grow = () => {
    const grown = new Int32Array(starts.length * 2);
    grown.set(starts);
    starts = grown;
  };
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      if (n === starts.length) grow();
      starts[n++] = start;
      lfCount++;
      start = i + 1;
    }
  }
  if (start < data.length) {
    if (n === starts.length) grow();
    starts[n++] = start;
  }
  // The answer is each line plus one LF: its length is the input's
  // bytes minus the LFs already in it, plus one LF per line.
  const out = Buffer.allocUnsafe(data.length - lfCount + n);
  const endsWithLF = data[data.length - 1] === 0x0a;
  let pos = 0;
  for (let k = n - 1; k >= 0; k--) {
    const s = starts[k];
    // The line ends at the LF before the next line's start, or at the
    // end of the file for the last line (one byte before it when the
    // file itself ends with a LF).
    const e = k + 1 < n ? starts[k + 1] - 1 : endsWithLF ? data.length - 1 : data.length;
    data.copy(out, pos, s, e);
    pos += e - s;
    out[pos++] = 0x0a;
  }
  return out;
}

if (process.argv[2]) {
  const data = fs.readFileSync(process.argv[2]);
  fs.writeSync(1, reverseLines(data));
} else {
  // The grader starts the program with no argument: the only file in
  // /input is <id>.in, and the answer goes to /output/<id>.out.
  const names = fs.readdirSync("/input").filter((n) => n.endsWith(".in"));
  if (names.length !== 1) {
    process.stderr.write("expected exactly one .in file in /input\n");
    process.exit(1);
  }
  const id = names[0].slice(0, -3);
  const data = fs.readFileSync("/input/" + names[0]);
  fs.writeFileSync("/output/" + id + ".out", reverseLines(data));
}
