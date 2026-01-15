import { Component, OnInit, inject } from '@angular/core';
import { FormGroup, FormControl, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { WorkorderTableComponent } from '../workorder-table/workorder-table';
import { CreateWorkorderComponent } from '../create-workorder/create-workorder';
import { WorkOrderService } from '../../services/workorder.service';
import { Observable } from 'rxjs';
import { WorkOrderDocument } from '../../models/workorder.model';

interface TimescaleOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-workorders',
  imports: [ReactiveFormsModule, NgSelectModule, CommonModule, WorkorderTableComponent, CreateWorkorderComponent],
  templateUrl: './workorders.html',
  styleUrl: './workorders.scss',
})
export class WorkordersComponent implements OnInit {
  private workOrderService = inject(WorkOrderService);
  
  timescaleForm!: FormGroup;
  workOrders$: Observable<WorkOrderDocument[]> = this.workOrderService.workOrders$;
  
  public timescaleOptions: TimescaleOption[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
  ];

  ngOnInit() {
    this.initializeForm();
  }

  private initializeForm() {
    this.timescaleForm = new FormGroup({
      timescale: new FormControl('month'),
    });
  }

 
}
