export interface WebhookConfig {
  url: string;
  events: string[];
  secret?: string;
  active: boolean;
}

export interface APIConfig {
  baseUrl: string;
  apiKey: string;
  headers?: Record<string, string>;
}

export interface IntegrationConfig {
  id: string;
  name: string;
  type: 'webhook' | 'api' | 'oauth';
  config: WebhookConfig | APIConfig | any;
  enabled: boolean;
}

export interface ExportFormat {
  format: 'json' | 'csv' | 'ical' | 'xml';
  includeCompleted: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
}