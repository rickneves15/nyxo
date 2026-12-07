import { App } from 'aws-cdk-lib';
import { NyxoInfraStack } from '../lib/nyxo-infra-stack';

const app = new App();
new NyxoInfraStack(app, 'NyxoInfraDev');
