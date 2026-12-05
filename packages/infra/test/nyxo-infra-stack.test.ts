import { test } from "node:test";
import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { NyxoInfraStack } from "../lib/nyxo-infra-stack";

test("the development stack synthesizes a private S3 bucket", () => {
  const stack = new NyxoInfraStack(new App(), "NyxoInfraDev");
  const template = Template.fromStack(stack);

  template.hasResourceProperties("AWS::S3::Bucket", {
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      BlockPublicPolicy: true,
      IgnorePublicAcls: true,
      RestrictPublicBuckets: true,
    },
  });
});
