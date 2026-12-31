import { CosmosClient } from '@azure/cosmos';
import { DefaultAzureCredential } from '@azure/identity';
import type { PredictionFeedbackRecord } from '../shared/contracts.js';

export interface PredictionFeedbackStore {
  create(record: PredictionFeedbackRecord): Promise<'created' | 'duplicate'>;
}

export class CosmosPredictionFeedbackStore implements PredictionFeedbackStore {
  private readonly container: ReturnType<ReturnType<CosmosClient['database']>['container']>;

  constructor(endpoint: string, database: string, container: string) {
    const client = new CosmosClient({
      endpoint,
      aadCredentials: new DefaultAzureCredential(),
    });
    this.container = client.database(database).container(container);
  }

  async create(record: PredictionFeedbackRecord): Promise<'created' | 'duplicate'> {
    try {
      await this.container.items.create(record);
      return 'created';
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        ('code' in error || 'statusCode' in error) &&
        ((error as { code?: number | string }).code === 409 ||
          (error as { statusCode?: number }).statusCode === 409)
      )
        return 'duplicate';
      throw error;
    }
  }
}

export function feedbackStoreFromEnvironment(
  env: NodeJS.ProcessEnv = process.env,
): PredictionFeedbackStore | undefined {
  const endpoint = env.COSMOS_ENDPOINT;
  const database = env.COSMOS_DATABASE;
  const container = env.COSMOS_FEEDBACK_CONTAINER;
  if (!endpoint || !database || !container) return undefined;
  return new CosmosPredictionFeedbackStore(endpoint, database, container);
}
