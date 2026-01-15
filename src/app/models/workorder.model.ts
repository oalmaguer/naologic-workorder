import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export interface WorkCenterDocument {
  docId: string;
  docType: string;
  data: {
    name: string;
  };
}

export interface WorkOrderDocument {
  docId: string;
  docType: 'workOrder';
  data: {
    name: string;
    workCenterId: string;           // References WorkCenterDocument.docId
    status: WorkOrderStatus;
    startDate: NgbDateStruct;
    endDate: NgbDateStruct;
  };
}

export enum WorkOrderStatus {
  Open = 'open',
  InProgress = 'in_progress',
  Blocked = 'blocked',
  Complete = 'complete',
}

