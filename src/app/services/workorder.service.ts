import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { WorkOrderDocument, WorkOrderStatus } from '../models/workorder.model';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export interface AddWorkOrderResult {
  success: boolean;
  workOrder?: WorkOrderDocument;
  error?: string;
}

@Injectable({
  providedIn: 'root',
})
export class WorkOrderService {
  private workOrdersSubject = new BehaviorSubject<WorkOrderDocument[]>([]);
  public workOrders$: Observable<WorkOrderDocument[]> = this.workOrdersSubject.asObservable();

  // Convert NgbDateStruct to Date for comparison
  private ngbDateToDate(date: NgbDateStruct): Date {
    return new Date(date.year, date.month - 1, date.day);
  }

  // Check if two date ranges overlap
  private datesOverlap(
    start1: NgbDateStruct, end1: NgbDateStruct,
    start2: NgbDateStruct, end2: NgbDateStruct
  ): boolean {
    const startDate1 = this.ngbDateToDate(start1);
    const endDate1 = this.ngbDateToDate(end1);
    const startDate2 = this.ngbDateToDate(start2);
    const endDate2 = this.ngbDateToDate(end2);
    
    // Two ranges overlap if one starts before the other ends
    return startDate1 <= endDate2 && startDate2 <= endDate1;
  }

  // Check if a new work order would overlap with existing ones in the same work center
  checkOverlap(workCenter: string, startDate: NgbDateStruct, endDate: NgbDateStruct, excludeId?: string): WorkOrderDocument | null {
    const existingOrders = this.workOrdersSubject.value.filter(wo => 
      wo.data.workCenterId === workCenter && wo.docId !== excludeId
    );
    

    for (const order of existingOrders) {
      if (this.datesOverlap(startDate, endDate, order.data.startDate, order.data.endDate)) {
        console.warn(`Overlap detected with "${order.data.name}" (${order.docId})`);
        return order;
      }
    }
    
    return null;
  }

  addWorkOrder(workOrderData: WorkOrderDocument['data']): AddWorkOrderResult {
    // Check for overlaps first
    const overlappingOrder = this.checkOverlap(
      workOrderData.workCenterId,
      workOrderData.startDate,
      workOrderData.endDate
    );
    
    if (overlappingOrder) {
      return {
        success: false,
        error: `This work order overlaps with "${overlappingOrder.data.name}". Work orders in the same work center cannot have overlapping dates.`
      };
    }

    const newWorkOrder: WorkOrderDocument = {
      docId: this.generateId(),
      docType: 'workOrder',
      data: { ...workOrderData }
    };
    
    const currentWorkOrders = this.workOrdersSubject.value;
    this.workOrdersSubject.next([...currentWorkOrders, newWorkOrder]);
    
    return { success: true, workOrder: newWorkOrder };
  }

  updateWorkOrder(id: string, updates: WorkOrderDocument['data']): AddWorkOrderResult {
    // Check for overlaps (excluding the work order being updated)
    const overlappingOrder = this.checkOverlap(
      updates.workCenterId,
      updates.startDate,
      updates.endDate,
      id  // Exclude the current work order from overlap check
    );
    
    if (overlappingOrder) {
      return {
        success: false,
        error: `This work order overlaps with "${overlappingOrder.data.name}". Work orders in the same work center cannot have overlapping dates.`
      };
    }

    const currentWorkOrders = this.workOrdersSubject.value;
    const index = currentWorkOrders.findIndex(wo => wo.docId === id);
    
    if (index === -1) {
      return { success: false, error: 'Work order not found' };
    }
    
    const updatedWorkOrder: WorkOrderDocument = { 
      docId: id, 
      docType: 'workOrder', 
      data: { ...updates } 
    };
    const newWorkOrders = [...currentWorkOrders];
    newWorkOrders[index] = updatedWorkOrder;
    
    this.workOrdersSubject.next(newWorkOrders);
    return { success: true, workOrder: updatedWorkOrder };
  }

  getWorkOrders(): WorkOrderDocument[] {
    return this.workOrdersSubject.value;
  }

  removeWorkOrder(id: string): void {
    const currentWorkOrders = this.workOrdersSubject.value;
    this.workOrdersSubject.next(currentWorkOrders.filter(wo => wo.docId !== id));
  }

  private generateId(): string {
    return `wo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
