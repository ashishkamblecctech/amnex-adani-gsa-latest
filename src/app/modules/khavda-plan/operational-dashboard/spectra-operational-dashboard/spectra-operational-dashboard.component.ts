import { Component } from '@angular/core';
import { OperationalPlatformService } from '../../../../common/services/operational-platform.service';
import { ToastService } from '../../../../common/services/toast.service';
import { KhavdaPlanComponent } from '../../khavda-plan.component';
import { PSS_ASSET_IDS, PSS_PLOT_ASSET_IDS, WIND_PSS_ASSET_IDS } from '../../khavda-asset-data';
import * as echarts from 'echarts';
import { firstValueFrom } from 'rxjs';
import { text } from 'stream/consumers';

@Component({
  selector: 'app-spectra-operational-dashboard',
  templateUrl: './spectra-operational-dashboard.component.html',
  styleUrl: './spectra-operational-dashboard.component.scss'
})
export class SpectraOperationalDashboardComponent {

  blockChart!: echarts.ECharts;
  inverterChart!: echarts.ECharts;
  robotChart!: echarts.ECharts;
  acWorkChart!: echarts.ECharts;

  blockProgressData: any = { rows: [] };
  inverterProgressData: any = { rows: [] };
  robotProgressData: any = { rows: [] };
  acProgressData: any = { rows: [] };

  energy_start_date: any;
  energy_end_date: any;

  // Track data loading state
  blockInverterDataLoaded = false;
  robotDataLoaded = false;
  acDataLoaded = false;


  ngAfterViewInit(): void {
    window.addEventListener('resize', () => this.resizeChart());
    //this.setDefaultSolarPlot();
    this.getSpectraData();
  }

  constructor(private operationalPlatformService: OperationalPlatformService, public toastService: ToastService,
    public khavdaPlanComponent: KhavdaPlanComponent) { }

  public blockDropDownValue: any;
  public availableReportDates: Date[] = [];
  public availableReportDatesStr: Set<string> = new Set();
  public disabledFilterDates: Date[] = [];
  public filteredBlockData: any[] = [];
  public filteredInverterData: any[] = [];
  public filteredRobotData: any[] = [];

  // AC Work Progress separate filters
  public availableACReportDates: Date[] = [];
  public availableACReportDatesStr: Set<string> = new Set();
  public disabledACFilterDates: Date[] = [];
  public filteredACDataAggregated: any = {}; // aggregated data for all blocks
  public selectedACFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate());
    return d;
  })();

  activeTab: 'Block/Inverter Progress' | 'Robot Progress' | 'AC Work Progress' = 'Block/Inverter Progress';

  public minFilterDate: Date = new Date();
  public maxFilterDate: Date = new Date();

  public selectedFilterDate: Date = (() => {
    const d = new Date();
    d.setDate(d.getDate());
    return d;
  })();

  async getSpectraData() {
    try {
      // Load initial tab data (Block/Inverter Progress)
      await this.loadBlockAndInverterData();
    } catch (error) {
      console.error('Error fetching initial data:', error);
    }
  }

  // Load Block and Inverter Progress Data
  async loadBlockAndInverterData() {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 2);

      const start_date = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
      const end_date = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
      const dateParams = `?start_date=${start_date}&end_date=${end_date}`;

      const [blockData, inverterData] = await Promise.all([
        firstValueFrom(this.operationalPlatformService.get_drone_survey_data(`/api/block_progress${dateParams}`)),
        firstValueFrom(this.operationalPlatformService.get_drone_survey_data(`/api/inverter_progress${dateParams}`))
      ]);

      this.blockProgressData = blockData;
      this.inverterProgressData = inverterData;

      // Validate API response
      if (!blockData?.rows || !inverterData?.rows) {
        console.error('Invalid API response: rows data is missing');
        this.blockInverterDataLoaded = true;
        return;
      }

      const lastBlockDate = blockData.rows[blockData.rows.length - 1]?.report_date || 'N/A';
      const lastDateBlockData = blockData.rows.filter(
        (item: any) => item.report_date === lastBlockDate
      );

      const uniqueBlocks = new Set(
        lastDateBlockData.map((item: any) => item.block_name)
      );

      this.blockDropDownValue = Array.from(uniqueBlocks).map((block: any) => ({
        block_name: block
      }));

      // Extract unique report dates from blockData
      this.availableReportDates = this.getUniqueReportDates(blockData.rows);

      // Update min and max dates from data
      this.updateMinMaxDatesFromData(this.availableReportDates);
      this.updateDisabledDates();

      // Set default selections to last date and first block
      if (this.availableReportDates.length > 0) {
        this.selectedFilterDate = this.availableReportDates[this.availableReportDates.length - 1];
      }
      if (this.blockDropDownValue.length > 0) {
        this.selectedBlock = this.blockDropDownValue[0].block_name;
      }

      // Filter data based on default selections
      this.filterDataByDateAndBlock();

      // Load charts after data is filtered with a delay to ensure DOM is ready
      setTimeout(() => {
        this.loadCharts(true);
      }, 100);
      this.blockInverterDataLoaded = true;
    } catch (error) {
      console.error('Error fetching block and inverter data:', error);
    }
  }

  // Load Robot Progress Data
  async loadRobotData() {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 2);

      const start_date = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
      const end_date = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
      const dateParams = `?start_date=${start_date}&end_date=${end_date}`;

      const robotData = await firstValueFrom(
        this.operationalPlatformService.get_drone_survey_data(`/api/robot_progress${dateParams}`)
      );

      this.robotProgressData = robotData;

      // Validate API response
      if (!robotData?.rows) {
        console.error('Invalid API response: robot rows data is missing');
        this.robotDataLoaded = true;
        return;
      }

      // Filter robot data by selected date
      if (this.selectedFilterDate) {
        const year = this.selectedFilterDate.getFullYear();
        const month = String(this.selectedFilterDate.getMonth() + 1).padStart(2, '0');
        const day = String(this.selectedFilterDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;

        this.filteredRobotData = robotData.rows.filter((item: any) => {
          return item.report_date === dateStr;
        });
      }

      // Load charts for robot data with delay
      setTimeout(() => {
        this.loadCharts(false);
      }, 100);
      this.robotDataLoaded = true;
    } catch (error) {
      console.error('Error fetching robot data:', error);
    }
  }

  // Load AC Work Progress Data
  async loadACData() {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 2);

      const start_date = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
      const end_date = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;
      const dateParams = `?start_date=${start_date}&end_date=${end_date}`;

      const acData = await firstValueFrom(
        this.operationalPlatformService.get_drone_survey_data(`/api/ac_work_progress${dateParams}`)
      );

      this.acProgressData = acData;

      // Validate API response
      if (!acData?.rows) {
        console.error('Invalid API response: AC rows data is missing');
        this.acDataLoaded = true;
        return;
      }

      // Extract unique AC report dates from AC data
      this.availableACReportDates = this.getUniqueACReportDates(acData.rows);

      // Update min and max dates from AC data
      this.updateMinMaxDatesFromData(this.availableACReportDates);
      this.updateACDisabledDates();

      // Set default selections for AC data (date only, no block selection)
      if (this.availableACReportDates.length > 0) {
        this.selectedACFilterDate = this.availableACReportDates[this.availableACReportDates.length - 1];
      }

      // Aggregate AC data by date
      this.aggregateACDataByDate();

      // Load charts after data is loaded with delay
      setTimeout(() => {
        this.loadCharts(false);
      }, 100);
      this.acDataLoaded = true;
    } catch (error) {
      console.error('Error fetching AC data:', error);
    }
  }


  selectedBlock = 'A16A_B01';
  onBlockChanges(event: any) {
    this.selectedBlock = event.target.value;
    this.khavdaPlanComponent.addBlockBoundaryOnMapWithBlockNo(this.selectedBlock);
    this.filterDataByDateAndBlock();
    this.loadCharts(false);
  }

  // Filter block and inverter data based on selected date and block
  filterDataByDateAndBlock(): void {
    if (!this.selectedFilterDate || !this.selectedBlock) return;

    const year = this.selectedFilterDate.getFullYear();
    const month = String(this.selectedFilterDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedFilterDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    // Filter block progress data with null check
    if (this.blockProgressData?.rows) {
      this.filteredBlockData = this.blockProgressData.rows.filter((item: any) => {
        return item.report_date === dateStr && item.block_name === this.selectedBlock;
      });
    } else {
      this.filteredBlockData = [];
    }

    // Filter inverter data with null check
    if (this.inverterProgressData?.rows) {
      this.filteredInverterData = this.inverterProgressData.rows.filter((item: any) => {
        return item.report_date === dateStr && item.block_name === this.selectedBlock;
      });
    } else {
      this.filteredInverterData = [];
    }

    // Filter robot data with null check
    if (this.robotProgressData?.rows) {
      this.filteredRobotData = this.robotProgressData.rows.filter((item: any) => {
        return item.report_date === dateStr;
      });
    } else {
      this.filteredRobotData = [];
    }
  }

  // Extract unique report dates from blockData and convert to Date objects
  getUniqueReportDates(rows: any[]): Date[] {
    const uniqueDates = new Set<string>();
    rows.forEach((row: any) => {
      if (row.report_date) {
        uniqueDates.add(row.report_date);
      }
    });
    // Store as string set for comparison
    this.availableReportDatesStr = uniqueDates;
    return Array.from(uniqueDates)
      .map(dateStr => {
        const [year, month, day] = dateStr.split('-');
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      })
      .sort((a, b) => a.getTime() - b.getTime());
  }

  // Calculate disabled dates (all dates within range that are NOT in availableReportDates)
  updateDisabledDates(): void {
    if (this.availableReportDates.length === 0) return;

    const disabled: Date[] = [];
    const current = new Date(this.minFilterDate);
    const maxDate = new Date(this.maxFilterDate);

    while (current <= maxDate) {
      const currentStr = current.toISOString().split('T')[0];
      const isAvailable = this.availableReportDates.some(d =>
        d.toISOString().split('T')[0] === currentStr
      );

      if (!isAvailable) {
        disabled.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }

    this.disabledFilterDates = disabled;
  }

  // Function to check if a date should be disabled
  isDateDisabled = (date: Date): boolean => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    return !this.availableReportDatesStr.has(dateStr);
  }

  // Update min and max filter dates from available dates
  updateMinMaxDatesFromData(availableDates: Date[]): void {
    if (availableDates.length === 0) return;

    // Sort dates to find min and max
    const sortedDates = availableDates.sort((a, b) => a.getTime() - b.getTime());
    this.minFilterDate = new Date(sortedDates[0]);
    this.maxFilterDate = new Date(sortedDates[sortedDates.length - 1]);
  }

  // Extract unique AC report dates
  getUniqueACReportDates(rows: any[]): Date[] {
    const uniqueDates = new Set<string>();
    rows.forEach((row: any) => {
      if (row.report_date) {
        uniqueDates.add(row.report_date);
      }
    });
    this.availableACReportDatesStr = uniqueDates;
    return Array.from(uniqueDates)
      .map(dateStr => {
        const [year, month, day] = dateStr.split('-');
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      })
      .sort((a, b) => a.getTime() - b.getTime());
  }

  // Calculate disabled AC dates
  updateACDisabledDates(): void {
    if (this.availableACReportDates.length === 0) return;

    const disabled: Date[] = [];
    const current = new Date(this.minFilterDate);
    const maxDate = new Date(this.maxFilterDate);

    while (current <= maxDate) {
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      const currentStr = `${year}-${month}-${day}`;

      if (!this.availableACReportDatesStr.has(currentStr)) {
        disabled.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }

    this.disabledACFilterDates = disabled;
  }

  // Function to check if an AC date should be disabled
  isACDateDisabled = (date: Date): boolean => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    return !this.availableACReportDatesStr.has(dateStr);
  }

  // Filter AC data based on selected date and block
  // Aggregate AC data by date - sum 1s across all blocks
  aggregateACDataByDate(): void {
    if (!this.selectedACFilterDate || !this.acProgressData?.rows) return;

    const year = this.selectedACFilterDate.getFullYear();
    const month = String(this.selectedACFilterDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.selectedACFilterDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;

    // Get all records for the selected date
    const acDataForDate = this.acProgressData.rows.filter((item: any) => {
      return item.report_date === dateStr;
    });

    // Define all AC work items
    const acWorkItems = [
      'idt_foundation_up_to_rail',
      'ht_lt_station_slab',
      'ht_lt_station_shed_installation',
      'ht_lt_station_sheeting_installation',
      'idt_foundation_grad_slab_dyke',
      'nifps_foundation',
      'bot_foundation',
      'aux_transformer_foundation',
      'idt_area_fencing',
      'idt_area_gate_installation',
      'idt_area_gravel_filling',
      'ht_lt_station_staircase',
      'cable_hanger_structure_messenger_wire',
      'fo_cable_laying',
      'control_cable_laying',
      'ht_panel_erection',
      'lt_panel_erection',
      'idt_erection',
      'scada_sacu_installation',
      'acdb_installation',
      'aux_transformer_installation',
      'nifps_installation',
      'ht_cable_terminations_idt_side',
      'lt_cable_terminations_lt_panel_to_idt',
      'lt_cable_terminations_inverter_to_lt_panel'
    ];

    // Aggregate counts for each work item
    this.filteredACDataAggregated = {};
    acWorkItems.forEach(item => {
      const count = acDataForDate.filter((record: any) =>
        parseFloat(record[item]) === 1.00
      ).length;
      this.filteredACDataAggregated[item] = count;
    });
  }

  // Handle AC date changes
  onACChartDateChange(event: Date) {
    this.selectedACFilterDate = event;
    this.aggregateACDataByDate();
    this.loadCharts(false);
  }

  onChartDateChange(event: Date) {
    const selectedDate = new Date(event);
    const today = new Date();

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const selectedDay = `${year}-${month}-${day}`;

    const todayYear = today.getFullYear();
    const todayMonth = String(today.getMonth() + 1).padStart(2, '0');
    const todayDay = String(today.getDate()).padStart(2, '0');
    const todayDayStr = `${todayYear}-${todayMonth}-${todayDay}`;

    let start_date: string;
    let end_date: string;

    if (selectedDay === todayDayStr) {
      const hours = today.getHours().toString().padStart(2, '0');
      const minutes = today.getMinutes().toString().padStart(2, '0');

      start_date = `${selectedDay} 00:00`;
      end_date = `${selectedDay} ${hours}:${minutes}`;
    } else {
      start_date = `${selectedDay} 00:00`;
      end_date = `${selectedDay} 23:59`;
    }
    this.energy_start_date = start_date;
    this.energy_end_date = end_date;

    // Filter data based on new date selection
    this.filterDataByDateAndBlock();

    this.loadCharts(false);
  }

  // clear() {
  //   this.selectedBlock = "A16A_B01";
  //   this.onBlockChanges({ target: { value: this.selectedBlock } });
  // }

  setTab(tab: 'Block/Inverter Progress' | 'Robot Progress' | 'AC Work Progress'): void {
    this.activeTab = tab;

    // Load appropriate data and charts based on tab selection
    if (tab === 'Block/Inverter Progress') {
      if (this.inverterChart) {
        this.inverterChart.dispose();        
      } else if (this.inverterChart) {
        this.inverterChart.dispose();        
      }
      // Always call API to refresh data
      this.loadBlockAndInverterData();
      this.khavdaPlanComponent.addBlockBoundaryOnMapWithBlockNo(this.selectedBlock);
    }
    else if (tab === 'Robot Progress') {
      if (this.robotChart) {
        this.robotChart.dispose();        
      }
      // Always call API to refresh data
      this.loadRobotData();
      this.khavdaPlanComponent.view.graphics.remove(this.khavdaPlanComponent.droneSurveyFeatureHighlight);
    }
    else if (tab === 'AC Work Progress') {
      if (this.acWorkChart) {
        this.acWorkChart.dispose();
      }
      // Always call API to refresh data
      this.loadACData();
      this.khavdaPlanComponent.view.graphics.remove(this.khavdaPlanComponent.droneSurveyFeatureHighlight);
    }
  }

  loadCharts(is_first_time: any): void {
    if (is_first_time) {
      this.fetchDateTimeFirstLoad();
    }
    if (this.activeTab === 'Block/Inverter Progress') {
      this.loadBlockProgressChart();
      this.loadInverterProgressChart();
    }
    else if (this.activeTab === 'Robot Progress') {
      this.loadRobotProgressChart();
    }
    else if (this.activeTab === 'AC Work Progress') {
      this.loadAcWorkProgressChart();
    }
  }

  fetchDateTimeFirstLoad() {
    let start_date: string;
    let end_date: string;

    const today = new Date();
    const formatDate = (d: Date) =>
      d.toISOString().split('T')[0];
    const todayDay = formatDate(today);
    const hours = today.getHours().toString().padStart(2, '0');
    const minutes = today.getMinutes().toString().padStart(2, '0');

    start_date = `${todayDay} 00:00`;
    end_date = `${todayDay} ${hours}:${minutes}`;
    this.energy_start_date = start_date;
    this.energy_end_date = end_date;
  }


  loadBlockProgressChart(): void {
    // Use filtered block data if available
    if (this.filteredBlockData && this.filteredBlockData.length > 0) {
      // Extract data from filtered block data
      const blockData = this.filteredBlockData[0];

      const blockStatus = ['Auguring', 'Piling', 'Piling Cap', 'Rafter', 'Bracing', 'Purlin', 'Module'];
      const current = [
        blockData.auguring_current || 0,
        blockData.piling_current || 0,
        blockData.piling_cap_current || 0,
        blockData.rafter_current || 0,
        blockData.bracing_current || 0,
        blockData.purlin_current || 0,
        blockData.module_current || 0
      ];
      const total = [
        blockData.auguring_total || 0,
        blockData.piling_total || 0,
        blockData.piling_cap_total || 0,
        blockData.rafter_total || 0,
        blockData.bracing_total || 0,
        blockData.purlin_total || 0,
        blockData.module_total || 0
      ];
      this.initBlockBarChart(blockStatus, current, total);
    } else {
      // Fallback to hardcoded data if no filtered data
      const blockStatus = ['Auguring', 'Piling', 'Piling Cap', 'Rafter', 'Bracing', 'Purlin', 'Module'];
      const current = [20, 60, 55, 35, 30, 25, 50];
      const total = [80, 100, 90, 60, 55, 50, 80];
      this.initBlockBarChart(blockStatus, current, total);
    }
  }

  loadInverterProgressChart(): void {
    setTimeout(() => {
      // Use filtered inverter data if available
      if (this.filteredInverterData && this.filteredInverterData.length > 0) {
        const inverterData = this.filteredInverterData[0];
        const notStarted = inverterData.count_not_started || 0;
        const auguring = inverterData.count_auguring || 0;
        const piling = inverterData.count_piling || 0;
        const completed = inverterData.count_inverter_completed || 0;
        this.initInverterPieChart(notStarted, auguring, piling, completed);
      } else {
        // Fallback to hardcoded data
        const notStarted = 10;
        const auguring = 40;
        const piling = 40;
        const completed = 10;
        this.initInverterPieChart(notStarted, auguring, piling, completed);
      }
    }, 200);
  }


  loadRobotProgressChart(): void {
    setTimeout(() => {
      // Use filtered robot data if available
      if (this.filteredRobotData && this.filteredRobotData.length > 0) {
        const robotData = this.filteredRobotData[0];
        const notStarted = robotData.count_not_started || 0;
        const piling = robotData.count_piling || 0;
        const structureCompleted = robotData.count_structure_completed || 0;
        const robotInstalled = robotData.count_robot_installed || 0;
        this.initRobotPieChart(notStarted, piling, structureCompleted, robotInstalled);
      } else {
        // Fallback to hardcoded data
        const notStarted = 10;
        const piling = 40;
        const structureCompleted = 40;
        const robotInstalled = 10;
        this.initRobotPieChart(notStarted, piling, structureCompleted, robotInstalled);
      }
    }, 200);
  }

  loadAcWorkProgressChart(): void {
    if (this.filteredACDataAggregated && Object.keys(this.filteredACDataAggregated).length > 0) {
      // Map AC work item fields
      const acWorkItems = [
        { key: 'idt_foundation_up_to_rail', label: 'Idt Foundation Up To Rail' },
        { key: 'ht_lt_station_slab', label: 'Ht Lt Station Slab' },
        { key: 'ht_lt_station_shed_installation', label: 'Ht Lt Station Shed Installation' },
        { key: 'ht_lt_station_sheeting_installation', label: 'Ht Lt Station Sheeting Installation' },
        { key: 'idt_foundation_grad_slab_dyke', label: 'Idt Foundation Grad Slab Dyke' },
        { key: 'nifps_foundation', label: 'Nifps Foundation' },
        { key: 'bot_foundation', label: 'Bot Foundation' },
        { key: 'aux_transformer_foundation', label: 'Aux Transformer Foundation' },
        { key: 'idt_area_fencing', label: 'Idt Area Fencing' },
        { key: 'idt_area_gate_installation', label: 'Idt Area Gate Installation' },
        { key: 'idt_area_gravel_filling', label: 'Idt Area Gravel Filling' },
        { key: 'ht_lt_station_staircase', label: 'Ht Lt Station Staircase' },
        { key: 'cable_hanger_structure_messenger_wire', label: 'Cable Hanger Structure Messenger Wire' },
        { key: 'fo_cable_laying', label: 'Fo Cable Laying' },
        { key: 'control_cable_laying', label: 'Control Cable Laying' },
        { key: 'ht_panel_erection', label: 'Ht Panel Erection' },
        { key: 'lt_panel_erection', label: 'Lt Panel Erection' },
        { key: 'idt_erection', label: 'Idt Erection' },
        { key: 'scada_sacu_installation', label: 'Scada Sacu Installation' },
        { key: 'acdb_installation', label: 'Acdb Installation' },
        { key: 'aux_transformer_installation', label: 'Aux Transformer Installation' },
        { key: 'nifps_installation', label: 'Nifps Installation' },
        { key: 'ht_cable_terminations_idt_side', label: 'Ht Cable Terminations Idt Side' },
        { key: 'lt_cable_terminations_lt_panel_to_idt', label: 'Lt Cable Terminations Lt Panel To Idt' },
        { key: 'lt_cable_terminations_inverter_to_lt_panel', label: 'Lt Cable Terminations Inverter To Lt Panel' }
      ];

      const acWorkStatus = acWorkItems.map(item => item.label);
      // Get aggregated counts (sum of 1s across all blocks)
      const current = acWorkItems.map(item =>
        this.filteredACDataAggregated[item.key] || 0
      );

      this.initAcWorkProgressBarChart(acWorkStatus, current);
    } else {
      // Fallback to empty data
      const acWorkStatus = ['No Data'];
      const current = [0];
      this.initAcWorkProgressBarChart(acWorkStatus, current);
    }
  }


  // Block Bar Chart
  initBlockBarChart(blockStatus: string[],current: number[],total: number[]): void {

    const chartDom = document.getElementById('blockProgressChart');

    if (!chartDom) {
      console.error('Progress chart DOM not found');
      return;
    }

    // Dispose old chart (important)
    if (this.blockChart) {
      this.blockChart.dispose();
    }

    this.blockChart = echarts.init(chartDom);

    const option = {
      backgroundColor: '#181a20',

      tooltip: { trigger: 'axis' },
      legend: { data: ['Current', 'Total'], bottom: 0, textStyle: { color: '#fff' } },
      grid: { left: '3%', right: '4%', bottom: '20%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category', data: blockStatus, // ✅ dynamic categories
        axisLabel: { text: 'Value', color: '#fff' },
        axisLine: { lineStyle: { color: '#181A20 ' } },
      },
      yAxis: {
        type: 'value', axisLabel: { color: '#fff' },
        splitLine: { lineStyle: { color: '#333' } },
        name: '(Value)', position: 'left', nameLocation: 'middle', nameGap: 30,
        nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 }
      },

      series: [
        {
          name: 'Current', type: 'bar', data: current, barWidth: 8,
          itemStyle: { color: '#22c55e', borderRadius: [15, 15, 0, 0] },
          // label: { show: true, position: 'top', color: '#fff'}
        },
        {
          name: 'Total', type: 'bar', data: total, barWidth: 8,
          itemStyle: { color: '#facc15', borderRadius: [15, 15, 0, 0] },
          // label: { show: true, position: 'top', color: '#fff' }
        }
      ]
    };

    this.blockChart.setOption(option);
  }



  // Inverter Pie Chart
  initInverterPieChart(notStarted: number, auguring: number, piling: number, completed: number): void {
    const inverterDom = document.getElementById('inverterProgressChart');
    if (!inverterDom) {
      console.error('Inverter chart DOM not found');
      return;
    }
    this.inverterChart = echarts.init(inverterDom);
    const total = notStarted + auguring + piling + completed;
    const option = {
      title: {
        text: `${total}`, left: 'center', top: 'middle', textStyle:
          { color: '#fff', fontSize: 18, fontWeight: 'bold', lineHeight: 30, align: 'center' }
      }, tooltip: {
        trigger: 'item', formatter: '{b}: {c} ({d}%)'
      },legend: {
        orient: 'vertical',
        right: 'right',
        top: 'middle',
        icon: 'circle',
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#fff' },
        data: ['Not Started', 'Auguring', 'Piling', 'Completed'],
        formatter: (name: string) => {
          const map: any = {
            'Not Started': notStarted,
            'Auguring': auguring,
            'Piling': piling,
            'Completed': completed
          };
          return `${name} (${map[name]})`;
        }
      },
      series: [
        {
          name: 'Inverter Progress', type: 'pie', radius: ['40%', '60%'], avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: false, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            {
              value: notStarted,
              name: 'Not Started',
              itemStyle: { color: '#9E9E9E' }   
            },
            {
              value: auguring,
              name: 'Auguring',
              itemStyle: { color: '#FF9800' }   
            },
            {
              value: piling,
              name: 'Piling',
              itemStyle: { color: '#2196F3' }   
            },
            {
              value: completed,
              name: 'Completed',
              itemStyle: { color: '#4CAF50' }   
            }
          ]
        }
      ]
    };
    this.inverterChart.setOption(option);
  }


  // Robot Pie Chart
  initRobotPieChart(notStarted: number, piling: number, structureCompleted: number, robotInstalled: number): void {
    const robotDom = document.getElementById('robotProgressChart');
    if (!robotDom) {
      console.error('Robot chart DOM not found');
      return;
    }
    this.robotChart = echarts.init(robotDom);
    const total = notStarted + piling + structureCompleted + robotInstalled;
    const option = {
      title: {
        text: `${total}`, left: 'center', top: 'middle', textStyle:
          { color: '#fff', fontSize: 15, fontWeight: 'bold', lineHeight: 25, align: 'right' }
      }, tooltip: {
        trigger: 'item', formatter: '{b}: {c} ({d}%)'
      }, legend: {
        orient: 'vertical', right: 'right', top: 'middle', icon: 'circle', itemWidth: 5, itemHeight: 5,
        textStyle: { color: '#fff' },
        data: [`Not Started (${notStarted})`, `Piling (${piling})`, `Structure Completed (${structureCompleted})`, `Robot Installed (${robotInstalled})`]
      },
      series: [
        {
          name: 'Robot Progress', type: 'pie', radius: ['35%', '65%'], avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: {
            label: { show: false, fontSize: 16, fontWeight: 'bold' }
          },
          labelLine: { show: false },
          data: [
            {
              value: notStarted, name: `Not Started (${notStarted})`,
              itemStyle: { color: '#9E9E9E', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            { value: piling, name: `Piling (${piling})`, itemStyle: { color: '#FF9800', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 } },
            {
              value: structureCompleted, name: `Structure Completed (${structureCompleted})`, itemStyle: { color: '#2196F3', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            },
            {
              value: robotInstalled, name: `Robot Installed (${robotInstalled})`, itemStyle: { color: '#4CAF50', borderWidth: 3, borderColor: '#181a20', borderRadius: 5 }
            }
          ]
        }
      ]
    };
    this.robotChart.setOption(option);
  }



  initAcWorkProgressBarChart(acWorkStatus: string[], current: number[]): void {
    const chartDom = document.getElementById('acWorkProgressChart');
    if (!chartDom) {
      console.error('Progress chart DOM not found');
      return;
    }
    // Dispose old chart (important)
    if (this.acWorkChart) {
      this.acWorkChart.dispose();
    }
    this.acWorkChart = echarts.init(chartDom);
    const option = {
      backgroundColor: '#181a20',
      tooltip: { trigger: 'axis' },
      legend: { data: ['Current', 'Total'], bottom: 0, textStyle: { color: '#fff' } },
      grid: { left: '3%', right: '4%', bottom: '20%', top: '10%', containLabel: true },
      //grid: { left: '3%', right: '4%', bottom: '28%', top: '10%', containLabel: true },
      xAxis: {
        type: 'category', data: acWorkStatus,
        //axisLabel: { color: '#fff', interval: 0, rotate: 45 },
        axisLabel: { show: false },
        axisLine: { lineStyle: { color: '#fff' } },
      },
      yAxis: {
        type: 'value', axisLabel: { color: '#fff' },
        splitLine: { lineStyle: { color: '#333' } },
        name: '(Value)', position: 'left', nameLocation: 'middle', nameGap: 30,
        nameTextStyle: { color: '#8F8F8F', lineHeight: 40, fontSize: 12 },
        //min: 0, max: 1, interval: 1
      },
      series: [
        {
          name: 'Current', type: 'bar', data: current, barWidth: 8,
          itemStyle: { color: '#22c55e', borderRadius: [5, 5, 0, 0] },
          // label: { show: true, position: 'top', color: '#fff'}
        }
      ]
    };
    this.acWorkChart.setOption(option);
  }
  

  resizeChart(): void {
    setTimeout(() => {
      if (this.inverterChart) this.inverterChart.resize();
      if (this.robotChart) this.robotChart.resize();
      // if (this.windChart) this.windChart.resize();
      // if (this.alarmSolarChart) this.alarmSolarChart.resize();
    }, 300);
  }


  // Drone Survey -- >> <<--
  isMinimized = false;
  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
    if (!this.isMinimized) {
      setTimeout(() => {
        this.loadCharts(false);
      }, 300);
    }
  }


  addBlockBoundaryOnMapWithBlockNo(event: any){
    this.khavdaPlanComponent.addBlockBoundaryOnMapWithBlockNo(event);
  }


}
