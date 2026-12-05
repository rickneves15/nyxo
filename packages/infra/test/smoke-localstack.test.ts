import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";

test("the S3 smoke check reports an unreachable LocalStack gateway", (context) => {
  const commands = mkdtempSync(join(tmpdir(), "nyxo-localstack-"));
  context.after(() => rmSync(commands, { recursive: true, force: true }));

  writeFileSync(join(commands, "curl"), "#!/bin/sh\nexit 7\n", { mode: 0o700 });
  writeFileSync(
    join(commands, "aws"),
    "#!/bin/sh\nprintf 'S3 is reachable\\n'\n",
    {
      mode: 0o700,
    },
  );

  const result = spawnSync("bash", ["scripts/smoke-localstack.sh"], {
    cwd: join(__dirname, ".."),
    encoding: "utf8",
    env: { ...process.env, PATH: `${commands}${delimiter}${process.env.PATH}` },
  });

  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /LocalStack gateway is not ready at http:\/\/127\.0\.0\.1:4566/,
  );
  assert.equal(result.stdout, "");
});
