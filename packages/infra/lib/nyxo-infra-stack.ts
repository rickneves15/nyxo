import { Stack } from 'aws-cdk-lib';
import { BlockPublicAccess, Bucket } from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';

export class NyxoInfraStack extends Stack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    new Bucket(this, 'DevelopmentBucket', {
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
    });
  }
}
