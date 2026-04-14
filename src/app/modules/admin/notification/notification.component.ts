import { Component, HostListener, OnInit } from '@angular/core';
import { AdminService } from '../../../common/services/admin.service';
import { ToastService } from '../../../common/services/toast.service';
import { PerformanceDashboardService } from '../../../common/services/performance-dashboard.service';

@Component({
  selector: 'app-notification',
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.scss'
})
export class NotificationComponent implements OnInit {

  notifications = [];

  constructor(private adminService: AdminService, private toastService: ToastService , private performanceDashboardService: PerformanceDashboardService) {

  }

  @HostListener('window:beforeunload')
  pageWiseDropOff() {
    var form_data = {
      flag: "insert",
      page_name: "Admin Module",
      page_url: window.location.pathname
    }
    this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
    });
  }

  ngOnInit(): void {

    var role_id: any = localStorage.getItem("role_id");
    if (role_id == 1 || role_id == 2) {
      this.getNotificationDetails('fetch', null);
    }
    else {
      this.getIssueFeedbackNotification('fetch', null);
    }
  }

  getIssueFeedbackNotification(flag: any, event: any) {

    let data
    if (flag == 'fetch') {
      data = {
        flag: "fetch",
        "user_id": localStorage.getItem("user_id")
      };

      this.adminService.getIssueFeedbackNotification(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.notifications = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });

    }
    // else if (flag == 'update') {
    //   const target = event.currentTarget as HTMLElement;
    //   const notificationId = target.getAttribute('notification_id');

    //   data = {
    //     flag: 'update',
    //     role_id: localStorage.getItem('role_id'),
    //     notification_id: parseInt(notificationId)
    //   }

    //   this.adminService.getIssueFeedbackNotification(data).subscribe((data: any) => {
    //     if (data.responseCode === 200) {
    //       this.notifications = data.data;
    //       this.getIssueFeedbackNotification('fetch', null);
    //     } else {
    //       this.toastService.show('Error', data.responseMessage, 'error');
    //     }
    //   });

    // }

  }

  public getNotificationDetails(flag: any, event: any) {
    let data
    if (flag == 'fetch') {
      data = {
        flag: "fetch",
        "user_id": localStorage.getItem("user_id")
      };

      this.adminService.get_notification_details_by_user(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.notifications = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });

    }
    else if (flag == 'update') {
      var local_role_id: any = localStorage.getItem("role_id");
      const target = event.currentTarget as HTMLElement;
      const notificationId = target.getAttribute('notification_id');

      data = {
        flag: 'update',
        role_id: localStorage.getItem('role_id'),
        notification_id: parseInt(notificationId)
      }

      if (local_role_id == 1 || local_role_id == 2) {

        this.adminService.get_notification_details_by_user(data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.notifications = data.data;
            this.getNotificationDetails('fetch', null);
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        });
      }
      else {

        this.adminService.getIssueFeedbackNotification(data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.notifications = data.data;
            this.getIssueFeedbackNotification('fetch', null);
          } else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        });

      }

    }

  }

  delete_notification(notification_id: any) {
    console.log(notification_id);
    var local_role_id: any = localStorage.getItem("role_id");
    let data = {
      flag: "delete",
      notification_id: notification_id,
      "user_id": localStorage.getItem("user_id")
    };

    if (local_role_id == 1 || local_role_id == 2) {

      this.adminService.get_notification_details_by_user(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.notifications = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    }
    else {

      this.adminService.getIssueFeedbackNotification(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.notifications = data.data;
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });

    }

  }

}
