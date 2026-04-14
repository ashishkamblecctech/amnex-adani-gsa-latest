import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { IdleService } from '../../common/services/idle.service';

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
export class MISDashboardComponent {
  public project_id = localStorage.getItem("project_id");
  menuItems: MenuItem[] = [
    {
      name: "Spatial Master Planning",
      label: "Spatial Master Planning",
      route: "/mis-dashboard/spatial-master-planning", icon: 'fa-x-list-clock'
    },
    {
      name: "Land Management",
      label: "Land Management",
      route: "/mis-dashboard/land-management", icon: 'fa-x-land'
    },
    {
      name: "Business Assets",
      label: "Business Assets",
      route: "/mis-dashboard/business-assets", icon: 'fa-x-suitcase'
    },
    {
      name: "Transport & Connectivity",
      label: "Transport & Connectivity",
      route: "/mis-dashboard/transport-connectivity", icon: 'fa-x-bus'
    },
    {
      name: "Utility Network",
      label: "Utility Network",
      route: "/mis-dashboard/utility-network", icon: 'fa-x-lamp'
    },
    {
      name: "Environment",
      label: "Environment",
      route: "/mis-dashboard/environment", icon: 'fa-x-environment'
    },
    // {
    //   name: "Performance Dashboard",
    //   label: "Performance Dashboard",
    //   route: "/mis-dashboard/performance-dashboard", icon: 'fa-x-performance-dashboard'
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
