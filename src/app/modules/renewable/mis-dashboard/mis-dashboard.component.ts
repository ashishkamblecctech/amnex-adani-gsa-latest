import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { IdleService } from '../../../common/services/idle.service'; 

interface MenuItem {
  name: string;
  route: string;
  icon: string;
  label: string;
}
@Component({
  selector: 'app-mis-dashboard',
  templateUrl: './mis-dashboard.component.html',
  styleUrl: './mis-dashboard.component.scss'
})
export class MisDashboardComponent {
sidebarCollapsed = false;
  
  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  public project_id = localStorage.getItem("project_id");
  menuItems: MenuItem[] = [
    {
      name: "Spatial Master Planning",
      label: "Spatial Master Planning",
      route: "/renewable/mis-dashboard/spatial-master-planning", icon: 'map'
    },
    {
      name: "Land Management",
      label: "Land Management",
      route: "/renewable/mis-dashboard/land-management", icon: 'land-plot'
    },
    {
      name: "Business Assets",
      label: "Business Assets",
      route: "/renewable/mis-dashboard/business-assets", icon: 'building-2'
    },
    {
      name: "Transport & Connectivity",
      label: "Transport & Connectivity",
      route: "/renewable/mis-dashboard/transport-connectivity", icon: 'van'
    },
    {
      name: "Utility Network",
      label: "Utility Network",
      route: "/renewable/mis-dashboard/utility-network", icon: 'network'
    },
    {
      name: "Environment",
      label: "Environment",
      route: "/renewable/mis-dashboard/environment", icon: 'leaf'
    },
    // {
    //   name: "Performance Dashboard",
    //   label: "Performance Dashboard",
    //   route: "/renewable/mis-dashboard/performance-dashboard", icon: 'fa-x-performance-dashboard'
    // }
  ];

  headerTitle: string = 'MIS Dashboard';

  constructor(private router: Router, private idleService:IdleService) { }

  ngOnInit(): void {
    this.idleService.startWatching();
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.updateHeaderTitle(event.urlAfterRedirects);
      }
    });
    this.updateHeaderTitle(this.router.url);
  }

  updateHeaderTitle(url: string) {
    const activeItem = this.menuItems.find(item => url.startsWith(item.route));
    this.headerTitle = activeItem ? activeItem.name : 'Admin Module';
  }
  isDisabled(item: any): boolean {
  return this.project_id == '224' &&
    (item.label === 'Transport & Connectivity' || item.label === 'Environment');
}
}
