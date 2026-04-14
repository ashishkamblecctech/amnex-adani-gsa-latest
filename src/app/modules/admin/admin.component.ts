import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

interface MenuItem {
  name: string;
  route: string;
  icon: string;
  label: string;
}

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {

  public role_id: any = localStorage.getItem("role_id");

  // menuItems: MenuItem[] = [
  //   {
  //     name: "User Management",
  //     label: "User Management",
  //     route: "/admin/user-management", icon: 'fa-x-user-management'
  //   },
  //   {
  //     name: "Module Management",
  //     label: "Module Management",
  //     route: "/admin/module-management", icon: 'fa-x-module-management'
  //   },
  //   {
  //     name: "Data Management",
  //     label: "Data Management",
  //     route: "/admin/data-management", icon: 'fa-x-data-management'
  //   },
  //   {
  //     name: "Issue & Feedback Management",
  //     label: "Issue & Feedback Management",
  //     route: "/admin/issue-feedback-management", icon: 'fa-x-feedback'
  //   },
  //   {
  //     name: "Help & Support",
  //     label: "Help & Support",
  //     route: "/admin/help-support-management", icon: 'fa-x-support'
  //   },
  //   {
  //     name: "Notification",
  //     label: "Notification",
  //     route: "/admin/notification", icon: 'fa-x-bell'
  //   },
  //   {
  //     name: "Performance Dashboard",
  //     label: "Performance Dashboard",
  //     route: "/admin/performance-dashboard", icon: 'fa-x-performance-dashboard'
  //   }
  // ];
  menuItems: MenuItem[];

  headerTitle: string = 'Admin Module';

  constructor(private router: Router) { }

  ngOnInit(): void {

    if (this.role_id == 1 || this.role_id == 2) {

      this.menuItems = [
        {
          name: "User Management",
          label: "User Management",
          route: "/admin/user-management", icon: 'fa-x-user-management'
        },
        {
          name: "Module Management",
          label: "Module Management",
          route: "/admin/module-management", icon: 'fa-x-module-management'
        },
        {
          name: "Data Management",
          label: "Data Management",
          route: "/admin/data-management", icon: 'fa-x-data-management'
        },
        {
          name: "Issue & Feedback Management",
          label: "Issue & Feedback Management",
          route: "/admin/issue-feedback-management", icon: 'fa-x-feedback'
        },
        {
          name: "Help & Support",
          label: "Help & Support",
          route: "/admin/help-support-management", icon: 'fa-x-support'
        },
        {
          name: "Notification",
          label: "Notification",
          route: "/admin/notification", icon: 'fa-x-bell'
        },
        {
          name: "Performance Dashboard",
          label: "Performance Dashboard",
          route: "/admin/performance-dashboard", icon: 'fa-x-performance-dashboard'
        }
      ];

    }

    else if (this.role_id == 5) {

      this.menuItems = [
        {
          name: "Data Management",
          label: "Data Management",
          route: "/admin/data-management", icon: 'fa-x-data-management'
        },
        {
          name: "Issue & Feedback Management",
          label: "Issue & Feedback Management",
          route: "/admin/issue-feedback-management", icon: 'fa-x-feedback'
        },
        {
          name: "Help & Support",
          label: "Help & Support",
          route: "/admin/help-support-management", icon: 'fa-x-support'
        },
        {
          name: "Notification",
          label: "Notification",
          route: "/admin/notification", icon: 'fa-x-bell'
        }
      ]

    }
    else if (this.role_id == 6) {

      this.menuItems = [

        {
          name: "Issue & Feedback Management",
          label: "Issue & Feedback Management",
          route: "/admin/issue-feedback-management", icon: 'fa-x-feedback'
        },
        {
          name: "Help & Support",
          label: "Help & Support",
          route: "/admin/help-support-management", icon: 'fa-x-support'
        },
        {
          name: "Notification",
          label: "Notification",
          route: "/admin/notification", icon: 'fa-x-bell'
        }


      ]

    }
    else if (this.role_id == 7) {
      this.menuItems = [
        {
          name: "User Management",
          label: "User Management",
          route: "/admin/user-management", icon: 'fa-x-user-management'
        },
        {
          name: "Module Management",
          label: "Module Management",
          route: "/admin/module-management", icon: 'fa-x-module-management'
        },
        {
          name: "Data Management",
          label: "Data Management",
          route: "/admin/data-management", icon: 'fa-x-data-management'
        },
        {
          name: "Issue & Feedback Management",
          label: "Issue & Feedback Management",
          route: "/admin/issue-feedback-management", icon: 'fa-x-feedback'
        },
        {
          name: "Help & Support",
          label: "Help & Support",
          route: "/admin/help-support-management", icon: 'fa-x-support'
        },
        {
          name: "Notification",
          label: "Notification",
          route: "/admin/notification", icon: 'fa-x-bell'
        },
        {
          name: "Performance Dashboard",
          label: "Performance Dashboard",
          route: "/admin/performance-dashboard", icon: 'fa-x-performance-dashboard'
        }
      ];


    }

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
}
