import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbDatepickerModule, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { PanelService } from '../../services/panel.service';
import { WorkOrderService } from '../../services/workorder.service';
import { WorkOrderDocument, WorkOrderStatus } from '../../models/workorder.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-create-workorder',
  imports: [ReactiveFormsModule, CommonModule, NgSelectModule, NgbDatepickerModule],
  templateUrl: './create-workorder.html',
  styleUrl: './create-workorder.scss',
})
export class CreateWorkorderComponent implements OnInit, OnDestroy {
  private panelService = inject(PanelService);
  private workOrderService = inject(WorkOrderService);
  private subscription: Subscription | null = null;
  
  workorderForm!: FormGroup;
  isOpen$ = this.panelService.isOpen$;
  errorMessage: string | null = null;
  
  // Edit mode properties
  isEditMode = false;
  editingWorkOrderId: string | null = null;

  statusOptions = [
    { label: 'Open', value: 'open' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Blocked', value: 'blocked' },
    { label: 'Complete', value: 'complete' },
  ];

  workCenterOptions = [
    { label: 'Genesis Hardware', value: '0' },
    { label: 'Rodriques Electrics', value: '1' },
    { label: 'Konsulting Inc', value: '2' },
    { label: 'McMarrow Distribution', value: '3' },
    { label: 'Spartan Manufacturing', value: '4' },
  ];

  minDate: NgbDateStruct = { year: 2026, month: 1, day: 1 };
  maxDate: NgbDateStruct = { year: 2026, month: 12, day: 31 };

  constructor() {}

  ngOnInit() {
    this.initializeForm();
    
    // Subscribe to editing work order changes
    this.subscription = this.panelService.editingWorkOrder$.subscribe(workOrder => {
      if (workOrder) {
        this.isEditMode = true;
        this.editingWorkOrderId = workOrder.docId;
        this.workorderForm.patchValue({
          workOrderName: workOrder.data.name,
          status: workOrder.data.status,
          workCenter: workOrder.data.workCenterId,
          startDate: workOrder.data.startDate,
          endDate: workOrder.data.endDate,
        });
      } else {
        this.isEditMode = false;
        this.editingWorkOrderId = null;
      }
    });

    // Subscribe to prefill data
    this.subscription.add(
      this.panelService.prefillData$.subscribe(data => {
        if (data) {
          this.workorderForm.patchValue({
            startDate: data.startDate || null,
            workCenter: data.workCenter || 'Genesis Hardware',
            // Also pre-fill endDate same as startDate by default if provided
            endDate: data.startDate || null
          });
        }
      })
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private initializeForm() {
    this.workorderForm = new FormGroup({
      workOrderName: new FormControl('', [Validators.required]),
      status: new FormControl('open', [Validators.required]),
      workCenter: new FormControl('Genesis Hardware', [Validators.required]),
      startDate: new FormControl<NgbDateStruct | null>(null, [Validators.required]),
      endDate: new FormControl<NgbDateStruct | null>(null, [Validators.required]),
    });
  }

  onCancel() {
    this.panelService.closePanel();
    this.resetForm();
  }

  private resetForm() {
    this.workorderForm.reset({
      status: 'open',
      workCenter: 'Genesis Hardware',
    });
    this.errorMessage = null;
    this.isEditMode = false;
    this.editingWorkOrderId = null;
  }

  onSave() {
    this.errorMessage = null;

    if (this.workorderForm.invalid) {
      this.workorderForm.markAllAsTouched();
      this.errorMessage = 'All fields are required';
      return;
    }

    const formValue = this.workorderForm.value;
    
    // Convert to Date for comparison
    const startDate = this.ngbDateToDate(formValue.startDate);
    const endDate = this.ngbDateToDate(formValue.endDate);

    if (endDate < startDate) {
      this.errorMessage = 'End date must be after start date';
      return;
    }

    const workOrderData: WorkOrderDocument['data'] = {
      name: formValue.workOrderName,
      status: formValue.status,
      workCenterId: formValue.workCenter,
      startDate: formValue.startDate,
      endDate: formValue.endDate,
    };

    let result;
    
    if (this.isEditMode && this.editingWorkOrderId) {
      // Update existing work order
      result = this.workOrderService.updateWorkOrder(this.editingWorkOrderId, workOrderData);
    } else {
      // Create new work order
      result = this.workOrderService.addWorkOrder(workOrderData);
    }

    if (!result.success) {
      this.errorMessage = result.error || 'Failed to save work order';
      return;
    }

    
    this.panelService.closePanel();
    this.resetForm();
  }

  private ngbDateToDate(date: NgbDateStruct | null): Date {
    if (!date) return new Date(0);
    return new Date(date.year, date.month - 1, date.day);
  }
}
