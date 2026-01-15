# Work Order Management System

A modern, timeline-based work order management application built with Angular for the Naologic project. This application allows users to visualize, create, and manage work orders across various work centers with a dynamic and responsive interface.

##  Features

- **Timeline Grid**: Visualize work orders across different timescales (Hour, Day, Week, Month).
- **Interactive Creation**: Click any empty cell on the timeline grid to open the "Create Work Order" panel with pre-filled starting date and work center based on the click position.
- **Dynamic "Now" Indicator**: Real-time vertical indicator showing the current time on the timeline across all zoom levels.
- **Robust Validation**: Form validation ensuring all fields are filled and start/end dates are logically consistent.
- **Overlap Detection**: Automatic checks to prevent work order overlaps within the same work center.
- **Pill Scaling**: Intelligent work order bar sizing that ensures status labels and actions remain readable even for short durations.
- **Replicated UI**: UI replicated from provided Sketch File.

##  Tech Stack

- **Framework**: [Angular](https://angular.io/) (v21)
- **Styling**: [Vanilla SCSS](https://sass-lang.com/)
- **Components**: [NgbBootstrap](https://ng-bootstrap.github.io/), [NgSelect](https://github.com/ng-select/ng-select)
- **State Management**: Reactive programming with [RxJS](https://rxjs.dev/)

##  Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd naologic
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

##  Running the Application

To start the development server:

```bash
npm start
```
or
```bash
ng serve --open
```

The application will be available at `http://localhost:4200/`.

##  Build

To build the project for production:

```bash
npm run build
```

##  Project Structure

- `src/app/components`: Contains the main UI components (Workorders, Workorder-Table, Create-Workorder).
- `src/app/services`: Contains the business logic (WorkOrderService, PanelService).
- `src/app/models`: Contains the shared interfaces and data structures (`WorkOrderDocument`, `WorkCenterDocument`).
- `src/app/brain`: Project documentation and walkthroughs.
