import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "node:test";

const unavailableGatewayResponses = [
  { name: "the gateway is unreachable", response: "exit 7" },
  { name: "the gateway redirects the health request", response: "printf 302" },
];

for (const { name, response } of unavailableGatewayResponses) {
  test(`the S3 smoke check fails when ${name}`, (context) => {
    const stubBinDir = mkdtempSync(join(tmpdir(), "nyxo-localstack-"));
    context.after(() => rmSync(stubBinDir, { recursive: true, force: true }));

    writeFileSync(join(stubBinDir, "curl"), `#!/bin/sh\n${response}\n`, {
      mode: 0o700,
    });
    writeFileSync(join(stubBinDir, "aws"), "#!/bin/sh\necho S3\n", {
      mode: 0o700,
    });

    const result = spawnSync("bash", ["scripts/smoke-localstack.sh"], {
      cwd: join(__dirname, ".."),
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${stubBinDir}${delimiter}${process.env.PATH}`,
      },
    });

    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(
      result.stderr,
      /LocalStack gateway is not ready at http:\/\/127\.0\.0\.1:4566/,
    );
    assert.equal(result.stdout, "");
  });
}
