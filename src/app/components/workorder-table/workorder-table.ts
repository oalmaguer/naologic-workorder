import { Component, Input, HostListener, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelService } from '../../services/panel.service';
import { WorkOrderService } from '../../services/workorder.service';
import { WorkCenterDocument, WorkOrderDocument } from '../../models/workorder.model';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

export type TimescaleType = 'day' | 'week' | 'month';

@Component({
  selector: 'app-workorder-table',
  imports: [CommonModule],
  templateUrl: './workorder-table.html',
  styleUrl: './workorder-table.scss',
})
export class WorkorderTableComponent implements OnChanges {
  @Input() workOrders: WorkOrderDocument[] | null = [];
  @Input() timescale: TimescaleType = 'month';
  
  public currentIndex = 0; // Index of current day/week/month in columns
  public columns: string[] = [];
  public columnWidth = 100; // Width per column in pixels

  public workCenters: WorkCenterDocument[] = [
    {
      docId: '0',
      docType: 'workCenter',
      data: {
        name: 'Genesis Hardware',
      },
    },
    {
      docId: '1',
      docType: 'workCenter',
      data: {
        name: 'Rodriques Electrics',
      },
    },
    {
      docId: '2',
      docType: 'workCenter',
      data: {
        name: 'Konsulting Inc',
      },
    },
    {
      docId: '3',
      docType: 'workCenter',
      data: {
        name: 'McMarrow Distribution',
      },
    },
    {
      docId: '4',
      docType: 'workCenter',
      data: {
        name: 'Spartan Manufacturing',
      },
    },
  ];

  // Track which menu is open
  openMenuId: string | null = null;

  constructor(
    private panelService: PanelService,
    private workOrderService: WorkOrderService
  ) {
    this.generateColumns();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['timescale'] || changes['workOrders']) {
      this.generateColumns();
    }
  }

  // Get the furthest end date from all work orders
  private getFurthestEndDate(): Date {
    const defaultEnd = new Date(2026, 11, 31); // Default: Dec 31, 2026
    
    if (!this.workOrders || this.workOrders.length === 0) {
      return defaultEnd;
    }
    
    let maxDate = defaultEnd;
    for (const wo of this.workOrders) {
      const endDate = this.ngbDateToDate(wo.data.endDate);
      if (endDate > maxDate) {
        maxDate = endDate;
      }
    }
    
    // Add some buffer (1 month) to make sure bar is fully visible
    const bufferedEnd = new Date(maxDate);
    bufferedEnd.setMonth(bufferedEnd.getMonth() + 1);
    
    return bufferedEnd;
  }

  // Convert NgbDateStruct to Date (used in generateColumns so defined early)
  private ngbDateToDate(date: { year: number; month: number; day: number }): Date {
    return new Date(date.year, date.month - 1, date.day);
  }

  private generateColumns() {
    const today = new Date();
    this.columns = [];
    
    // Timeline starts Jan 1, 2026
    const timelineStart = new Date(2026, 0, 1);
    // Timeline ends at furthest work order end date (or Dec 31, 2026 if no work orders)
    const timelineEnd = this.getFurthestEndDate();
    
    switch (this.timescale) {
      case 'day':
        // Show all days from start to end
        let currentDay = new Date(timelineStart);
        let dayIndex = 0;
        while (currentDay <= timelineEnd) {
          const dayName = currentDay.toLocaleDateString('en-US', { weekday: 'short' });
          const dayNum = currentDay.getDate();
          const month = currentDay.toLocaleDateString('en-US', { month: 'short' });
          this.columns.push(`${dayName} ${dayNum} ${month}`);
          
          // Mark current day
          if (currentDay.toDateString() === today.toDateString()) {
            this.currentIndex = dayIndex;
          }
          
          currentDay.setDate(currentDay.getDate() + 1);
          dayIndex++;
        }
        this.columnWidth = 100;
        break;
        
      case 'week':
        // Show all weeks from start to end
        let weekStart = new Date(timelineStart);
        // Adjust to start of first week (Sunday)
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        let weekIndex = 0;
        
        while (weekStart <= timelineEnd) {
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          
          const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
          const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
          const startYear = weekStart.getFullYear();
          const endYear = weekEnd.getFullYear();
          
          let label: string;
          if (startMonth === endMonth) {
            label = `${startMonth} ${weekStart.getDate()}-${weekEnd.getDate()}`;
          } else if (startYear === endYear) {
            label = `${startMonth} ${weekStart.getDate()}-${endMonth} ${weekEnd.getDate()}`;
          } else {
            label = `${startMonth} ${weekStart.getDate()} '${startYear % 100}-${endMonth} ${weekEnd.getDate()} '${endYear % 100}`;
          }
          this.columns.push(label);
          
          // Mark current week
          if (today >= weekStart && today <= weekEnd) {
            this.currentIndex = weekIndex;
          }
          
          weekStart.setDate(weekStart.getDate() + 7);
          weekIndex++;
        }
        this.columnWidth = 100;
        break;
        
      case 'month':
      default:
        // Show months from Jan 2026 to end date
        let currentMonth = new Date(timelineStart);
        let monthIndex = 0;
        
        while (currentMonth <= timelineEnd) {
          const monthName = currentMonth.toLocaleDateString('en-US', { month: 'short' });
          const year = currentMonth.getFullYear();
          this.columns.push(`${monthName} ${year}`);
          
          // Mark current month
          if (currentMonth.getMonth() === today.getMonth() && currentMonth.getFullYear() === today.getFullYear()) {
            this.currentIndex = monthIndex;
          }
          
          currentMonth.setMonth(currentMonth.getMonth() + 1);
          monthIndex++;
        }
        this.columnWidth = 100;
        break;
    }
  }

  // Close menu when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.menu-btn') && !target.closest('.context-menu')) {
      this.openMenuId = null;
    }
  }

  onCellClick(centerId: string, columnIndex: number) {
    const timelineStart = this.getTimelineStart();
    let clickedDate = new Date(timelineStart);
    
    switch (this.timescale) {
      case 'day':
        clickedDate.setDate(timelineStart.getDate() + columnIndex);
        break;
      case 'week':
        clickedDate.setDate(timelineStart.getDate() + (columnIndex * 7));
        break;
      case 'month':
      default:
        clickedDate.setMonth(timelineStart.getMonth() + columnIndex);
        break;
    }

    const ngbDate: NgbDateStruct = {
      year: clickedDate.getFullYear(),
      month: clickedDate.getMonth() + 1,
      day: clickedDate.getDate()
    };

    this.panelService.openPanelWithData({
      startDate: ngbDate,
      workCenter: centerId
    });
  }

  // Get work orders for a specific work center
  getWorkOrdersForCenter(centerId: string): WorkOrderDocument[] {
    return (this.workOrders || []).filter(wo => wo.data.workCenterId === centerId);
  }

  // Get the row index for a work center
  getWorkCenterRowIndex(centerId: string): number {
    return this.workCenters.findIndex(wc => wc.docId === centerId);
  }



  // Get the start of the timeline - fixed to Jan 1, 2026
  private getTimelineStart(): Date {
    return new Date(2026, 0, 1); // Jan 1, 2026
  }

  // Calculate position and width for a work order bar based on timescale
  getWorkOrderStyle(workOrder: WorkOrderDocument): { left: string; width: string } {
    const timelineStart = this.getTimelineStart();
    const startDate = this.ngbDateToDate(workOrder.data.startDate);
    const endDate = this.ngbDateToDate(workOrder.data.endDate);
    
    let startOffset: number;
    let duration: number;
    
    switch (this.timescale) {
      case 'day':
        // Each column is 1 day
        const startDaysDiff = Math.floor((startDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        const endDaysDiff = Math.floor((endDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24));
        startOffset = startDaysDiff * this.columnWidth;
        duration = Math.max(1, endDaysDiff - startDaysDiff + 1) * this.columnWidth;
        break;
        
      case 'week':
        // Each column is 1 week (7 days)
        const startWeeksDiff = (startDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24 * 7);
        const endWeeksDiff = (endDate.getTime() - timelineStart.getTime()) / (1000 * 60 * 60 * 24 * 7);
        startOffset = startWeeksDiff * this.columnWidth;
        duration = Math.max(0.2, endWeeksDiff - startWeeksDiff) * this.columnWidth;
        break;
        
      case 'month':
      default:
        // Each column is 1 month
        const startMonthsDiff = (startDate.getFullYear() - timelineStart.getFullYear()) * 12 
          + (startDate.getMonth() - timelineStart.getMonth())
          + (startDate.getDate() / 30);
        const endMonthsDiff = (endDate.getFullYear() - timelineStart.getFullYear()) * 12 
          + (endDate.getMonth() - timelineStart.getMonth())
          + (endDate.getDate() / 30);
        startOffset = startMonthsDiff * this.columnWidth;
        duration = Math.max(0.1, endMonthsDiff - startMonthsDiff) * this.columnWidth;
        break;
    }
    
    const left = Math.max(0, startOffset);
    const width = Math.max(160, duration);
    
    return {
      left: `${left}px`,
      width: `${width}px`
    };
  }

  // Calculate position for the current time indicator
  getNowIndicatorStyle(): { left: string; display: string } {
    const now = new Date();
    const timelineStart = this.getTimelineStart();
    const timelineEnd = this.getFurthestEndDate();
    
    if (now < timelineStart || now > timelineEnd) {
      return { left: '0', display: 'none' };
    }

    let offsetSeconds: number;
    let totalSeconds: number;
    
    switch (this.timescale) {
      case 'day':
        // 1 column = 1 day (86400 seconds)
        offsetSeconds = (now.getTime() - timelineStart.getTime()) / 1000;
        const pixelsPerSecondDay = this.columnWidth / (24 * 60 * 60);
        return {
          left: `${offsetSeconds * pixelsPerSecondDay}px`,
          display: 'block'
        };
        
      case 'week':
        // 1 column = 1 week (7 days)
        offsetSeconds = (now.getTime() - timelineStart.getTime()) / 1000;
        const pixelsPerSecondWeek = this.columnWidth / (7 * 24 * 60 * 60);
        return {
          left: `${offsetSeconds * pixelsPerSecondWeek}px`,
          display: 'block'
        };
        
      case 'month':
      default:
        // Precise month calculation
        const startYear = timelineStart.getFullYear();
        const startMonth = timelineStart.getMonth();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        
        const fullMonthsDiff = (currentYear - startYear) * 12 + (currentMonth - startMonth);
        
        const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const progressInMonth = now.getDate() / daysInCurrentMonth;
        
        const left = (fullMonthsDiff + progressInMonth) * this.columnWidth;
        
        return {
          left: `${left}px`,
          display: 'block'
        };
    }
  }

  // Get status color for work order bar background
  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': '#E0F7FA',
      'in_progress': '#EDEEFF',
      'blocked': '#FFFCF1',
      'complete': '#F8FFF3'
    };
    return colors[status] || '#E0F7FA';
  }

  // Get status border color for work order bar
  getStatusBorderColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': '#80DEEA',
      'in_progress': '#DEE0FF',
      'blocked': '#FFF5CF',
      'complete': '#D1FAB3'
    };
    return colors[status] || '#80DEEA';
  }

  // Get status pill background color
  getStatusPillColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': '#E4FDFF',
      'in_progress': '#D6D8FF',
      'blocked': '#FCEEB5',
      'complete': '#E1FFCC'
    };
    return colors[status] || '#E4FDFF';
  }

  // Get status display label
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'open': 'Open',
      'in_progress': 'In progress',
      'blocked': 'Blocked',
      'complete': 'Complete'
    };
    return labels[status] || status;
  }

  // Get text color based on status (dark text for light backgrounds)
  getStatusTextColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': 'black',
      'in_progress': 'black',
      'blocked': 'black',
      'complete': 'black'
    };
    return colors[status] || 'black';
  }

  // Get pill text color
  getStatusPillTextColor(status: string): string {
    const colors: { [key: string]: string } = {
      'open': '#00B0BF',
      'in_progress': '#3E40DB',
      'blocked': '#B13600',
      'complete': '#08A268'
    };
    return colors[status] || '#333333';
  }

  // Check if any work order in this center has an open menu
  isRowMenuOpen(centerId: string): boolean {
    if (!this.openMenuId) return false;
    const workOrders = this.getWorkOrdersForCenter(centerId);
    return workOrders.some(wo => wo.docId === this.openMenuId);
  }

  // Toggle menu for a work order
  toggleMenu(event: Event, workOrderId: string) {
    event.preventDefault();
    event.stopPropagation();
    this.openMenuId = this.openMenuId === workOrderId ? null : workOrderId;
  }

  // Edit work order
  onEdit(workOrder: WorkOrderDocument) {
    this.openMenuId = null;
    this.panelService.openPanelForEdit(workOrder);
  }

  // Delete work order
  onDelete(workOrder: WorkOrderDocument) {
    this.openMenuId = null;
    this.workOrderService.removeWorkOrder(workOrder.docId);
  }
}
