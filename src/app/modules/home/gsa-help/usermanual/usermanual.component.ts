import { Component, ElementRef, HostListener, ViewChild, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-usermanual',
  templateUrl: './usermanual.component.html',
  styleUrls: ['./usermanual.component.scss']
})
export class UsermanualComponent implements AfterViewInit {
  @ViewChild('container', { static: true }) container!: ElementRef<HTMLElement>;

  sections: { [key: string]: HTMLElement } = {};
  activeSection: string = 'Landing';

  ngAfterViewInit() {
    const sectionIds = [
      'landingSection', 'businessSection', 'helpSection', 'otherWebsitesSection', 'aboutGSASection', 'privacyPolicySection',
      'loginSection', 'forgotPasswordSection', 'registrationSection', 'profileSection', 'adminModuleIconSection', 'myWorkspaceSection',
      'projectSection', 'mapNavigationSection', 'baseMapGallerySection', 'moduleListSection', 'layerListSection', 'operationalListSection',
      'drawingToolSection', 'measurementToolSection', 'bookmarkToolSection', 'identifyToolSection', 'feedbackSection', 'editingSection',
      'exportSection', 'importSection', 'shareSection', 'layerTransparencySection', 'notificationSection', 'powerToolsSection', 'analyticalToolsSection',
      'misDashboardSection', 'eGovernanceSection', 'project3dSection', 'mapNavigation3DSection', 'measurement3DSection', 'elevationProfileSection',
      'adminSection', 'userManagementSection', 'moduleManagementSection', 'dataManagementSection', 'issueFeedbackSection', 'helpSupportSection'
    ];

    sectionIds.forEach(id => {
      const element = document.getElementById(id);
      if (element) this.sections[id] = element;
    });
  }

  scrollToSection(sectionId: string) {
    const section = this.sections[sectionId];
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      this.activeSection = sectionId;
    }
  }

  @HostListener('window:scroll', [])
  onScroll() {
    for (const id in this.sections) {
      const section = this.sections[id];
      if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
          this.activeSection = id;
          break;
        }
      }
    }
  }

  
}
