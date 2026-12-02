import type { ConnectorDefinition, HotelProperty, DepartmentalMonthlyLedger, ReservationSummary } from '../../shared/types.ts';

/**
 * Future-ready Hospitality Data Connector Interfaces.
 * NOTE: In this prototype, all data originates from the reproducible synthetic dataset generator.
 * No live PMS, POS, ERP, or CRM integrations are claimed or executed.
 */
export interface HospitalitySourceConnector<TRecord> {
  readonly connectorId: string;
  readonly sourceType: ConnectorDefinition['category'];
  readonly isLiveIntegration: false;
  validateSchema(records: unknown[]): { valid: boolean; errors: string[] };
  extractForPeriod(propertyId: string, period: string): Promise<TRecord[]>;
}

export const CONNECTOR_REGISTRY: ConnectorDefinition[] = [
  {
    connectorId: 'conn_pms_opera_mews',
    name: 'Property Management System (PMS) Adapter',
    category: 'PMS',
    targetSystems: ['Oracle OPERA Cloud', 'Mews PMS', 'Protel'],
    status: 'INTERFACE_READY_SYNTHETIC_DEMO',
    syncMode: 'Scheduled Batch + Webhook Ready',
    canonicalEntitiesMapped: ['HotelProperty', 'DailyRoomPerformance', 'GuestSegment'],
    notes: 'Interface defined; currently fed by reproducible synthetic daily room ledger.',
  },
  {
    connectorId: 'conn_pos_micros_lightspeed',
    name: 'Point of Sale (POS) F&B Adapter',
    category: 'POS',
    targetSystems: ['Oracle Simphony', 'Lightspeed Restaurant', 'Infrasys'],
    status: 'INTERFACE_READY_SYNTHETIC_DEMO',
    syncMode: 'Scheduled Batch + Webhook Ready',
    canonicalEntitiesMapped: ['FBTransactionSummary', 'EventMeetingRecord'],
    notes: 'Interface defined; currently fed by synthetic outlet covers, COGS, and waste records.',
  },
  {
    connectorId: 'conn_erp_usali_gl',
    name: 'ERP / USALI General Ledger Adapter',
    category: 'ERP / General Ledger',
    targetSystems: ['SAP S/4HANA', 'DATEV', 'NetSuite', 'M3 Hospitality'],
    status: 'INTERFACE_READY_SYNTHETIC_DEMO',
    syncMode: 'Scheduled Batch + Webhook Ready',
    canonicalEntitiesMapped: ['DepartmentalMonthlyLedger', 'PropertyUndistributedMonthly'],
    notes: 'Follows USALI 12th Revised Edition chart of accounts mapping; demo uses synthetic GL entries.',
  },
  {
    connectorId: 'conn_wfm_labour',
    name: 'Workforce Management & Payroll Adapter',
    category: 'Workforce Management',
    targetSystems: ['Fourth', 'Deputy', 'Personio', 'Quinyx'],
    status: 'INTERFACE_READY_SYNTHETIC_DEMO',
    syncMode: 'Scheduled Batch + Webhook Ready',
    canonicalEntitiesMapped: ['DepartmentalMonthlyLedger.labourCost', 'overtimeHours', 'agencyTempHours'],
    notes: 'Tracks regular hours, overtime multipliers, and agency temp staffing; synthetic in demo.',
  },
  {
    connectorId: 'conn_crs_channel',
    name: 'CRS & OTA Distribution Channel Adapter',
    category: 'Channel Manager / CRS',
    targetSystems: ['SiteMinder', 'D-EDGE', 'Sabre SynXis'],
    status: 'INTERFACE_READY_SYNTHETIC_DEMO',
    syncMode: 'Scheduled Batch + Webhook Ready',
    canonicalEntitiesMapped: ['ReservationSummary', 'distributionCommission'],
    notes: 'Captures gross vs net room revenue and OTA commission rates; synthetic in demo.',
  },
];

export type PropertyConnectorContract = HospitalitySourceConnector<HotelProperty>;
export type LedgerConnectorContract = HospitalitySourceConnector<DepartmentalMonthlyLedger>;
export type ChannelConnectorContract = HospitalitySourceConnector<ReservationSummary>;
