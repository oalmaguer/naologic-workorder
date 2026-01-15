import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WorkOrderDocument } from '../models/workorder.model';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export interface PrefillData {
  startDate?: NgbDateStruct;
  workCenter?: string;
}

@Injectable({
  providedIn: 'root',
})
export class PanelService {
  private isOpenSubject = new BehaviorSubject<boolean>(false);
  public isOpen$: Observable<boolean> = this.isOpenSubject.asObservable();

  private editingWorkOrderSubject = new BehaviorSubject<WorkOrderDocument | null>(null);
  public editingWorkOrder$: Observable<WorkOrderDocument | null> = this.editingWorkOrderSubject.asObservable();

  private prefillDataSubject = new BehaviorSubject<PrefillData | null>(null);
  public prefillData$: Observable<PrefillData | null> = this.prefillDataSubject.asObservable();

  openPanel() {
    this.editingWorkOrderSubject.next(null);
    this.prefillDataSubject.next(null);
    this.isOpenSubject.next(true);
  }

  openPanelWithData(data: PrefillData) {
    this.editingWorkOrderSubject.next(null);
    this.prefillDataSubject.next(data);
    this.isOpenSubject.next(true);
  }

  openPanelForEdit(workOrder: WorkOrderDocument) {
    this.editingWorkOrderSubject.next(workOrder);
    this.prefillDataSubject.next(null);
    this.isOpenSubject.next(true);
  }

  closePanel() {
    this.isOpenSubject.next(false);
    this.editingWorkOrderSubject.next(null);
  }

  togglePanel() {
    this.isOpenSubject.next(!this.isOpenSubject.value);
  }

  getEditingWorkOrder(): WorkOrderDocument | null {
    return this.editingWorkOrderSubject.value;
  }
}
