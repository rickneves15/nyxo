import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { test } from "vitest";

const gatewayError =
  /LocalStack gateway is not ready at http:\/\/127\.0\.0\.1:4566/;
const failureCases = [
  {
    name: "the gateway is unreachable",
    health: "exit 7",
    s3: "echo S3",
    error: gatewayError,
  },
  {
    name: "the gateway redirects the health request",
    health: "printf 302",
    s3: "echo S3",
    error: gatewayError,
  },
  {
    name: "the endpoint returns an invalid S3 response",
    health: "printf 200",
    s3: "printf '{}'",
    error: /LocalStack S3 returned an invalid ListBuckets response/,
  },
];

for (const { name, health, s3, error } of failureCases) {
  test(`the S3 smoke check fails when ${name}`, ({ onTestFinished }) => {
    const stubBinDir = mkdtempSync(join(tmpdir(), "nyxo-localstack-"));
    onTestFinished(() => rmSync(stubBinDir, { recursive: true, force: true }));

    writeFileSync(join(stubBinDir, "curl"), `#!/bin/sh\n${health}\n`, {
      mode: 0o700,
    });
    writeFileSync(join(stubBinDir, "aws"), `#!/bin/sh\n${s3}\n`, {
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
    assert.match(result.stderr, error);
    assert.equal(result.stdout, "");
  });
}
