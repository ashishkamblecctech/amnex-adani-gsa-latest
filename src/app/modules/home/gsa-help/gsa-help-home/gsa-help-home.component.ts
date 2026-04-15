import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonService } from '../../../../common/services/common.service';
import { ToastService } from '../../../../common/services/toast.service';
import { environment } from '../../../../../environments/environment.development';

interface ImageData {
  url: string;
  maxWidth?: string; // e.g., '20px', '80px', '100%'
  align?: 'start' | 'center' | 'end'; // alignment: 'start', 'center', 'end'
}

interface VideoData {
  url: string;
  maxWidth?: string;
  align?: 'start' | 'center' | 'end';
  controls?: boolean;
}

type TitledSectionDescriptionItem =
  | string
  | { type: 'image'; image: ImageData }
  | { type: 'video'; video: VideoData };
type TitledSectionDescriptionLine = TitledSectionDescriptionItem | TitledSectionDescriptionItem[];

type ContentItem = 
  | string 
  | { type: 'image'; image: ImageData } 
  | { type: 'video'; video: VideoData }
  | { type: 'badge'; text: string }
  | { type: 'paragraph'; text: string }
  | {
      type: 'titled-section-item';
      title: string;
      titleSuffix?: string;
      image?: ImageData;
      description: string | TitledSectionDescriptionLine[];
      showTitleBullet?: boolean;
      descriptionListType?: 'unordered' | 'ordered';
      renderDescriptionAsPlainText?: boolean;
    };

interface SubSection {
  id: string;
  title: string;
  content: ContentItem[];
  mainImage?: ImageData;
}

interface HelpSection {
  id: string;
  title: string;
  overview: string;
  mainImage?: ImageData;
  introContent?: ContentItem[];
  subsections: SubSection[];
}

@Component({
  selector: 'app-gsa-help-home',
  templateUrl: './gsa-help-home.component.html',
  styleUrl: './gsa-help-home.component.scss'
})
export class GsaHelpHomeComponent implements OnInit, OnDestroy {
  private readonly helpVideoBaseUrl = `${environment.baseUrl}/project/getfile/Gatishakti Video`;

  helpForm: FormGroup;
  file: File;
  searchQuery: string = '';
  showContactModal: boolean = false;
  submitted: boolean = false;
  activeSection: string = 'landing-page';
  expandedSections: string[] = ['landing-page'];
  readProgress: number = 0;
  showBackToTop: boolean = false;
  mobileMenuOpen: boolean = false;
  private scrollTimeout: any;
  private ticking: boolean = false;
  private pendingScrollTarget: string | null = null;
  private pendingScrollAlignment: any = null;
  private pendingHighlightFocusTimeout: any = null;
  searchMatchIndex: number = -1;
  searchMatchCount: number = 0;

  helpSections: HelpSection[] = [
    {
      id: 'landing-page',
      title: '1. Landing Page',
      overview: 'The landing page serves as the gateway to essential information and services related to the web application. It includes Project Overview, News and Updates, Business links, User Guide, and Contact details.',
      mainImage: { url: 'assets/images/User_Manual/1_Landing Page.jpg', maxWidth: '65%', align: 'center' },
      subsections: [
        {
          id: '1.1-business',
          title: '1.1 Business',
          content: [
            'Click on the ',
            { type: 'badge', text: 'BUSINESSES' },
            ' icon to view respective project sites in the list below and view each site on the map.',
            'Select a project site from the dropdown or map to navigate to the project site, if logged in. You\'ll be redirected to the login page if not logged in.',
          ]
        },
        {
          id: '1.2-help',
          title: '1.2 Help',
          content: [
            'Click on the ',
            { type: 'badge', text: 'HELP' },
            ' icon to see the user manual or report platform issues.',
            'Access comprehensive guides and troubleshooting resources.'
          ]
        },
        {
          id: '1.3-other-websites',
          title: '1.3 Other Websites',
          content: [
            'Click on ',
            { type: 'badge', text: 'OTHER WEBSITES' },
            ' and select each option to navigate to the respective website.',
            'Access related Adani portals and services.'
          ]
        },
        {
          id: '1.4-about-gsa',
          title: '1.4 About GSA',
          content: [
            'This section gives an overview of the Gati Shakti Platform – its Background & Need, Vision, Benefits and Team. Click on Read more to view the entire content'
          ]
        },
        {
          id: '1.5-privacy-policy',
          title: '1.5 Privacy Policy',
          content: [
            'Click on Privacy Policy in the footer to view the data policies pertaining to the web portal.'
          ]
        }
      ]
    },
    {
      id: 'user-login',
      title: '2. User Login',
      overview: 'This section describes the user login process and password recovery options for accessing the platform.',
      mainImage: { url: 'assets/images/User_Manual/2_User Login.jpg', maxWidth: '65%', align: 'center' },
      introContent: [
        {
          type: 'paragraph',
          text: 'There are multiple ways to access any site on the Gati Shakti platform which are explained the video as below.'
        },
        {
          type: 'video',
          video: {
            url: `${this.helpVideoBaseUrl}/01_Ways to Login_1.mp4`,
            maxWidth: '65%',
            align: 'center',
            controls: true
          }
        }
      ],
      subsections: [
        {
          id: '2.1-forgot-password',
          title: '2.1 Forgot Password',
          content: [
            {
              type: 'titled-section-item',
              title: 'Step 1',
              titleSuffix: ' Enter the registered Email ID and an OTP will be sent to the mail.',
              description: [
                { type: 'image', image: { url: 'assets/images/User_Manual/4_1forgot password.jpg', maxWidth: '65%', align: 'center' } }
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Step 2',
              titleSuffix: ' Enter the received OTP in the portal and click on Submit.',
              description: [
                { type: 'image', image: { url: 'assets/images/User_Manual/4_2forgot password.jpg', maxWidth: '65%', align: 'center' } }
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Step 3',
              titleSuffix: ' Set a new password to log in and click on Submit.',
              description: [
                { type: 'image', image: { url: 'assets/images/User_Manual/4_3forgot password.jpg', maxWidth: '65%', align: 'center' } }
              ]
            },
            {
              type: 'paragraph',
              text: 'A success message will be displayed: "Your Password has been changed successfully".'
            },
            {
              type: 'paragraph',
              text: 'Click on LOGIN to return to the Login Page.'
            }
          ]
        }
      ]
    },
    {
      id: 'user-registration',
      title: '3. User Registration',
      overview: 'New users can register for platform access by filling in their details including email, employee ID, password, user type, business, and project site.',
      mainImage: { url: 'assets/images/User_Manual/3_User Registration.jpg', maxWidth: '65%', align: 'center' },
      subsections: [
        {
          id: '3.1-registration-details',
          title: '3.1 Registration Details',
          content: [
            'You need to fill up the details i.e. Email ID, Employee ID, Password, User type(Data Viewer/Data Editor), Business and Project Site (from the drop-down option) to register.'
          ]
        }
      ]
    },
    {
      id: 'profile-page',
      title: '4. Profile Page',
      overview: 'The Profile Page allows users to view and manage their account information and access administrative features.',
      mainImage: { url: 'assets/images/User_Manual/5_Profile_Page.jpg', maxWidth: '65%', align: 'center' },
      subsections: [
        {
          id: '4.1-admin-module-icon',
          title: '4.1 Admin Module Icon',
          content: [
            'Click on admin module icon ',
            { type: 'image', image: { url: 'assets/images/User_Manual/Admin_Module_Icon.jpg', maxWidth: '65%', align: 'center' } },
            ' from the header to navigate to admin page (covered in Admin Page)',
            'Access admin page features covered in Admin Page section.'
          ]
        },
        {
          id: '4.2-my-workspace',
          title: '4.2 My Workspace',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/6_My_Workspace.jpg', maxWidth: '65%', align: 'center' } },
            'You can click on ',
            { type: 'image', image: { url: 'assets/images/User_Manual/Edit_Icon.jpg', maxWidth: '65%', align: 'center' } },
            ' option from Profile page to get to the My Workspace page.',
          ]
        }
      ]
    },
    {
      id: 'project-site-2d',
      title: '5. Project Site Page - 2D',
      overview: 'The 2D Project Site Page provides an interactive map interface with comprehensive tools for spatial planning, analysis, and data visualization.',
      mainImage: { url: 'assets/images/User_Manual/7_ProjectSite_Page.jpg', maxWidth: '65%', align: 'center' },
      subsections: [
        {
          id: '5.1-map-navigation',
          title: '5.1 Map Navigation Tools',
          content: [
            { 
              type: 'titled-section-item', 
              title: 'Fit to Full Extent',
              image: { url: 'assets/images/User_Manual/Fit to full extent.jpg', maxWidth: '25px' },
              description: 'Enables to view the entire geographic extent of mapped data with a single click.'
            },
            { 
              type: 'titled-section-item', 
              title: 'Full Screen',
              image: { url: 'assets/images/User_Manual/Full Screen.jpg', maxWidth: '25px' },
              description: 'A display mode where the application will be visible entirely without any borders, tabs or toolbars.'
            },
            { 
              type: 'titled-section-item', 
              title: 'Overview Map',
              image: { url: 'assets/images/User_Manual/Overview map icon.jpg', maxWidth: '25px' },
              description: [
                'A simplified, bird\'s-eye view of a larger geographic area.',
                'Click on the icon button to view the overview map on portal.'
              ]
            },
            { 
              type: 'titled-section-item', 
              title: 'Location Details',
              image: { url: 'assets/images/User_Manual/Lat Long Details.jpg', maxWidth: '25px' },
              description: 'Location details will display Latitude and Longitude at the bottom of the page of a particular location where the mouse is pointing within map extent/AOI.'
            },
            { 
              type: 'titled-section-item', 
              title: 'Co-ordinate Search',
              image: { url: 'assets/images/User_Manual/Edit_Icon.jpg', maxWidth: '25px' },
              description: [
                'Click button next to the location details to search location by entering Latitude(X) and Longitude(Y).',
                'After entering the X, Y values click on "Search" button and it will direct to that location on the map and display a pin-point at that location.'
              ]
            }
          ]
        },
        {
          id: '5.2-basemap-gallery',
          title: '5.2 Base Map Gallery',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Basemap Gallery.jpg', maxWidth: '65%', align: 'center' } },
            'By default, a drone image will be displayed first on the project site page.',
            'Selecting any of these base maps sets it as the active base map for the Application.'
          ]
        },
        {
          id: '5.3-module-list',
          title: '5.3 Module List',
          content: [
            'Click on the module list (left panel) to view the respective module on the project map.',
            'There are total 9 modules within the module list.',
            'Click on the Expand icon button to expand and view the module layers list.'
          ]
        },
        {
          id: '5.4-layer-list',
          title: '5.4 Layer List',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Layer_List.png', maxWidth: '65%', align: 'center' } },
            'Based on the module selected, layer list will be displayed on post Log-in page.',
            'Layers will be categorized into different levels i.e., Level 1, Level 2 and Level 3.',
            'Note: The levels will differ based on module selection.'
          ]
        },
        {
          id: '5.5-operational-list',
          title: '5.5 Operational List',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Operational_List.png', maxWidth: '65%', align: 'center' } },
            'The operational layer list will automatically expand when a layer is added to it.',
            'You can relocate the operational list to any location on the project site page.',
            'Note: If you haven\'t saved the operational list, it will not be recovered after logging out.',
            'Upon selection, a table for the selected layer will appear at the bottom of the portal.',
            { type: 'image', image: { url: 'assets/images/User_Manual/Attribute_Table.png', maxWidth: '65%', align: 'center' } },
          ]
        },
        {
          id: '5.6-drawing-tool',
          title: '5.6 Drawing Tool',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/DrawingTool.png', maxWidth: '65%', align: 'center' } },
            'Select a Shape and click on the map to start drawing.',
            'You can move, resize, rotate and delete your shapes by selecting them and using the respective options.',
            'Note: Any changes made using the draw tool will be user-specific and will be erased upon logging out of the application if not saved.'
          ]
        },
        {
          id: '5.7-measurement-tool',
          title: '5.7 Measurement Tool',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/MeasurementTool.png', maxWidth: '65%', align: 'center' } },
            'By selecting any of the measurement tools, your mouse pointer will change to a cross-hair pointer to draw on a map.',
            'After drawing on map, double click to release the Tool.',
            'The Tool will function as toggle button, allowing you to start and stop measuring.'
          ]
        },
        {
          id: '5.8-bookmark-tool',
          title: '5.8 Bookmark Tool',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Bookmark.png', maxWidth: '65%', align: 'center' } },
            'This tool allows you to save and quickly revisit specific views or locations within the map.',
            'Once saved, selecting the bookmark from the list will display the map at that specific view or location.',
            'Saved bookmarks are user-specific, meaning only you can access the bookmarks you create.'
          ]
        },
        {
          id: '5.9-identify-tool',
          title: '5.9 Identify Tool / Information Tool',
          content: [
             { type: 'image', image: { url: 'assets/images/User_Manual/Information Tool.jpg', maxWidth: '65%', align: 'center' } },
            'The "i" button will work as a toggle to turn the functionality on or off.',
            'When you click on the Identify Tool, the tool will be activated, and the button will be highlighted to indicate that the functionality is currently active.',
            'You can then click on the map to select a feature.',
            'Click on the Identify Tool again to deactivate the functionality.'
          ]
        },
        {
          id: '5.10-feedback',
          title: '5.10 Feedback',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Feedback.jpg', maxWidth: '65%', align: 'center' } },
            'A feedback option will be available at the bottom of the Information Tool dialog box, allowing you to provide feedback for any feature.',
            'The list of feedback submissions will be visible to the admin when they log in through the admin portal, where they can review and take further action on your shared feedback.'
          ]
        },
        {
          id: '5.11-editing',
          title: '5.11 Editing',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Attribute Editing.jpg', maxWidth: '65%', align: 'center' } },
            'Note: Only users with Data Editor Role will be able to use this functionality.',
            'The fields for the feature will be as per the data model, and you won\'t be able to make changes to these fields while adding a new feature.',
            'The information for the new feature will not be integrated into the existing database until it is approved by a senior authority.',
            'Once an approver user approves the added information, it will then be integrated into the existing layer.'
          ]
        },
        {
          id: '5.12-export',
          title: '5.12 Export',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Map_Export.png', maxWidth: '65%', align: 'center' } },
            'Export map and data in various formats.',
            'Note: For KML files, make sure the file is in the same projection as the existing data to ensure it aligns correctly.',
            'The uploaded files will be user-specific, meaning they will only be accessible to you and will be deleted once logged out of the portal.'
          ]
        },
        {
          id: '5.13-import',
          title: '5.13 Import',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Import_Tool.png', maxWidth: '65%', align: 'center' } },
            'Import various file formats including shapefiles, GeoJSON, KML, and images.',
            'Note: For JPG/JPEG files, you\'ll need to enter the latitude and longitude of all four corners of the image to ensure it is positioned accurately on the map.',
            'The uploaded files will be user-specific, meaning they will only be accessible to you and will be deleted once logged out of the portal.'
          ]
        },
        {
          id: '5.14-share',
          title: '5.14 Share',
          content: [
            'User will be able to share the map using Email and screenshot attachment function.',
            'Share function will take a snapshot of the visible screen including the marking done on the map using draw tool.',
            'This functionality will help users in sharing the marked areas where changes are required.',
            'When the user clicks on Share option, the system will redirect to Outlook to enter an email address of recipients and message/description.',
            'The current map extent snapshot will automatically be attached with that email.'
          ]
        },
        {
          id: '5.15-layer-transparency',
          title: '5.15 Layer Transparency',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Layer_Transparency.png', maxWidth: '65%', align: 'center' } },
            'The Layer Transparency feature allows you to adjust the visibility of layers displayed on the map by changing their transparency.',
            'Note: In the drop-down list, you will only see layers that are part of the operational layer list (those that are currently active or visible on the map).'
          ]
        },
        {
          id: '5.16-notification',
          title: '5.16 Notification',
          content: [
            'You will have access to the notification option located at the top right panel of the web portal.',,
            { type: 'image', image: { url: 'assets/images/User_Manual/Notification pop-up.jpg', maxWidth: '65%', align: 'center' }},
            'An icon will display a pop-up showing the number of new notifications, alerting you to any available updates.',
            'By clicking the notification button, you can view the complete list of notifications.'
          ]
        },
        {
          id: '5.17-power-tools',
          title: '5.17 Power Tools',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Power_Tools.png', maxWidth: '65%', align: 'center' }},
             { type: 'image', image: { url: 'assets/images/User_Manual/Power Tools.jpg', maxWidth: '65%', align: 'center' }},
             {type: 'titled-section-item', title: 'Underground Utility Overlaps', description: ['This tool allows visualizing and managing underground utility infrastructure directly through maps.', 'By integrating detailed overlays of utility networks such as water, sewer, gas, and electrical lines, you can view the spatial distribution and alignment of these assets'] },
             {type: 'titled-section-item', title: 'Port Buildings', description: ['This functionality allows you to view all port buildings directly on the map with a single click.',' Click on the legend icon to identify different port buildings, such as electric sub-stations, port assets, etc.'] },
             {type: 'titled-section-item', title: 'Land Development', description: ['This functionality allows you to view land status directly on the map through a single click.',' Click on the legend icon to differentiate various land parcels based on its development status i.e. Developed, In-progress and Proposed.'] },
             {type: 'titled-section-item', title: 'Swipe Tool', description: [{ type: 'image', image: { url: 'assets/images/User_Manual/Swipe Tool.png', maxWidth: '65%', align: 'center' }}, 'The Swipe tool allows you to easily compare the content of different layers on the map.', ' It will be available under the Special Tools>>Power Tools section on the Web GIS portal.', 'Note: Only layers available in the operational list will be available in the drop-down.'] },
          ]
        },
        {
          id: '5.18-analytical-tools',
          title: '5.18 Analytical Tools',
          content: [
            {
              type: 'titled-section-item',
              title: 'Proximity Analysis',
              description: [
                'The Proximity Analysis tool helps you understand how close or far things are from each other on the map.',
                'To use it, select Proximity Analysis from the Analytical tool option.',
                'You will see three options in the tool: By Location, By Layer, and By Polygon.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Proximity_By_Location.png', maxWidth: '65%', align: 'center' }},
                'For the By Location option, select a layer from the list and define the distance (ranging from 100m to 2000m).',
                'A pop-up will appear with a message of "Please Click on Map", allowing you to specify a location on the map.',
                'Based on your entered distance, a buffer will be created around the point you placed on the map. Then click on Locate.',
                'All features of the selected layer within that buffer will be highlighted on the map.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Proximity_By_Layer.png', maxWidth: '65%', align: 'center' }},
                'For the By Layer option, first select a Source layer or Primary layer, and choose a column from the layer\'s attributes and one of its value from the drop-down list.',
                'Then set the distance (between 100m to 2000m) and click on Locate.',
                'A buffer will be generated around the selected feature of the Primary layer based on the distance you input.',
                'Now select the Target layer or Secondary layer and click on Search Target Layer. All features of the Secondary layer within the buffer area will be displayed on the map.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Proximity_By_Polygon.png', maxWidth: '65%', align: 'center' }},
                'For the By Polygon option, select a layer from the drop-down list.',
                'You can either draw a polygon on the map or upload polygon geometry in KML format.',
                'Now select a layer from the drop-down list and search.',
                'The result will highlight all the features of the selected layer that fall within the polygon geometry on the map.',
                'Note: For all three options, the layer in the Operational Layer list must be checked for it to appear in the drop-down list of the functionality.'
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Corridor Analysis',
              description: [{ type: 'image', image: { url: 'assets/images/User_Manual/Corridor_Analysis_Image.png', maxWidth: '65%', align: 'center' }}]
            },
            {
              type: 'titled-section-item',
              title: 'Query Tool',
              description: [
                'Queries help you identify and focus on a set of predefined features to find relevant information.',
                'By selecting Attribute Query, you can search and filter data based on the attribute values of each feature and display the results based on your selection.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Attribute_Query_New.jpg', maxWidth: '65%', align: 'center' }},
                'For Spatial Query, you can search and filter data of a layer based on a specific area or geometry you select.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Spatial_Query.jpg', maxWidth: '65%', align: 'center' }},
                'Clicking on the Pre-defined option will show you a list of all predefined queries. You can click on any of these queries to view direct results.',
                { type: 'image', image: { url: 'assets/images/User_Manual/Predefined_Query.jpg', maxWidth: '65%', align: 'center' }}
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Co-ordinate to Point',
              description: ['Use the Coordinate to Point functionality to convert tabular coordinate data into spatial points on a map.', { type: 'image', image: { url: 'assets/images/User_Manual/Co-ordinate to Point_Image.png', maxWidth: '65%', align: 'center' }}]
            },
            {
              type: 'titled-section-item',
              title: 'Spatial Analysis',
              description: [
                { type: 'image', image: { url: 'assets/images/User_Manual/Spatial Analysis.png', maxWidth: '65%', align: 'center' }},
                'Note: The drop-down list will, by default, include three available layers: Master Plan Zoning, Revenue Boundaries, and CRZ Categories.'
              ]
            }
          ]
        },
        {
          id: '5.19-search-tools',
          title: '5.19 Search Tools',
          content: [
            {
              type: 'paragraph',
              text: 'It is used to search mainly for land or assets in the Khavda site. For that you should feed some information to the tool and it will help you to find the land or assets.'
            },
            {
              type: 'titled-section-item',
              title: 'Land Search Tool',
             description: [
                'The Land Search Tool allows you to search for land records using multiple filters. When you click on the tool, a tab opens with filter options. You can select the desired village, procurement status, holding status, and Revenue No of the land. After choosing the required filters, click on the Select button to view the result. The output will be displayed below based on the selected criteria.',
                'Note: You can clear all highlights and the table by clicking on the Clear button.'
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Asset Search',
              description: [
                'The Asset Search tool helps you quickly find and highlight assets on the Khavda site using filters such as layer, plot, block, and Asset ID.',
                'It supports both single and multiple asset search, and the selected assets are highlighted on the map with details shown in the information card or attribute table.',
                'You can reset the tool using the Clear button or close it from the Asset Search card.'
              ]
            }
          ]
        },
        {
          id: '5.20-connectivity-tools',
          title: '5.20 Network Mapping Tools',
          content: [
            {
              type: 'paragraph',
              text: 'This section provides information about the available connectivity tools and how they can be used for analysis and planning.'
            },
            {
              type: 'titled-section-item',
              title: 'PSS → String',
              description: [
                'The tool allows you to view and analyze connected assets in a hierarchical manner.',
                'After opening the tool, clicking on the PSS highlights all assets connected to it. Selecting an IDT displays the connected LT cables and inverters, and the Show Table option provides the corresponding table view.',
                'You can also open the inverter table and select any inverter to view its connected strings. Clicking on another inverter will display the strings connected to that inverter.',
                {
                  type: 'video',
                  video: {
                    url: `${this.helpVideoBaseUrl}/04_Network Mapping - PSS to String.mp4`,
                    maxWidth: '65%',
                    align: 'center',
                    controls: true
                  }
                }
              ]
            },
            {
              type: 'titled-section-item',
              title: 'PSS ↔ IDT',
              description: [
                'The tool displays the connected network output after you click on the button.',
                'Selecting the PSS highlights the HT cables and IDTs connected to it.',
                'You can click on any IDT to highlight the connected LT cable and PSS.',
                {
                  type: 'video',
                  video: {
                    url: `${this.helpVideoBaseUrl}/05_Network Mapping – PSS to IDT.mp4`,
                    maxWidth: '65%',
                    align: 'center',
                    controls: true
                  }
                }
              ]
            },
            {
              type: 'titled-section-item',
              title: 'IDT ↔ Inverter',
              description: [
                'The tool displays the connected IDT and Inverters after you click on the button.',
                'Selecting any IDT highlights the connected LT cables and inverters.',
                'You can also use the reverse flow by clicking on an inverter to highlight the connected LT cable and IDT.',
                // {
                //   type: 'video',
                //   video: {
                //     url: 'assets/videos/IDTtoInverters.mp4',
                //     maxWidth: '65%',
                //     align: 'center',
                //     controls: true
                //   }
                // }
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Inverters ↔ Strings',
             description: [
                'The tool displays the inverters and strings after you click on the button.',
                'Selecting any inverter shows the connected output for that inverter.',
                'Clicking on a string highlights its connection to the inverter.',
                {
                  type: 'video',
                  video: {
                    url: `${this.helpVideoBaseUrl}/06_Network Mapping – Inverter to Strings.mp4`,
                    maxWidth: '65%',
                    align: 'center',
                    controls: true
                  }
                }
              ]
            }
          ]
        },
        {
          id: '5.21-mis-dashboard',
          title: '5.21 MIS Dashboard',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Dashboard.png', maxWidth: '65%', align: 'center' }},
            'The MIS Dashboard feature allows you to view various types of charts based on the selected module.',
            'This information serves as a summary of the dataset available within the selected module.',
            'Note: The pie chart will be generated based on the available data in the Web GIS application database.'
          ]
        },
        {
          id: '5.22-egovernance',
          title: '5.22 E-Governance',
          content: [
            {
              type: 'titled-section-item',
              title: 'E-Governance',
              description: [
                'The E-Governance module serves as a central repository for all essential project-related documents, providing a unified platform for you to manage and access them efficiently.',
                'To access this module, click on the E-Governance Module on the project site page, which will redirect you to the dedicated E-Governance page.',
                { type: 'image', image: { url: 'assets/images/User_Manual/E_Gov_1.jpg', maxWidth: '65%', align: 'center' }},
                'You can view the versioning column, and by clicking on the versioning button, you will be able to access, view and download different versions of the document.',
                { type: 'image', image: { url: 'assets/images/User_Manual/E-Governance_Versioning.jpg', maxWidth: '65%', align: 'center' }},
                'Note: GSA Admin team and Data Editor will have the rights to add and remove the documents.'
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'project-site-3d',
      title: '6. Project Site Page – 3D',
      overview: 'The 3D Project Site Page provides an immersive three-dimensional visualization of project areas with advanced navigation and analysis tools.',
      subsections: [
        {
          id: '6.1-map-navigation-3d',
          title: '6.1 Map Navigation Tools',
          content: [
            {
              type: 'titled-section-item',
              title: 'Fit to Full Extent',
              image: { url: 'assets/images/User_Manual/Fit to full extent.jpg', maxWidth: '65%', align: 'center' },
              description: ['Enables to view the entire geographic extent of mapped data with a single click.']
            },
            {
              type: 'titled-section-item',
              title: 'Full Screen',
              image: { url: 'assets/images/User_Manual/Full Screen.jpg', maxWidth: '65%', align: 'center' },
              description: ['A display mode where the application will be visible entirely without any borders, tabs or toolbars.']
            },
            {
              type: 'titled-section-item',
              title: 'Overview Map',
              description: [
                'A simplified, bird\'s-eye view of a larger geographic area.',
                [
                  'Click the',
                  { type: 'image', image: { url: 'assets/images/User_Manual/Overview map icon.jpg', maxWidth: '25px', align: 'start' } },
                  ' button to view the overview map on portal.'
                ]
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Location Details',
              image: { url: 'assets/images/User_Manual/Lat Long Details.jpg', maxWidth: '65%', align: 'center' },
              description: ['Location details will display Latitude and Longitude at the bottom of the page of a particular location where the mouse is pointing within map extent/AOI.']
            }
          ]
        },
        {
          id: '6.2-measurement-tool-3d',
          title: '6.2 Measurement Tool',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/MeasurementTool_3d.png', maxWidth: '65%', align: 'center' }},
            'By selecting any of the measurement tools, your mouse pointer will change to a cross-hair pointer to draw on a map.',
            'After drawing on map, double click to release the Tool.',
            'The Tool will function as toggle button, allowing you to start and stop measuring.'
          ]
        },
        {
          id: '6.3-elevation-profile',
          title: '6.3 Elevation Profile',
          content: [
           { type: 'image', image: { url: 'assets/images/User_Manual/Elevation Profile_1.png', maxWidth: '65%', align: 'center' }},
            'The Elevation Profile functionality allows you to visualize and analyze elevation changes along a specified path or line within a 3D scene or terrain.',
            'The Tool will function as toggle button, allowing you to start and stop measuring.',
            'The elevation profile will be displayed as a graph, with elevation on the Y-axis and distance on the X-axis.',
            'This lets you see how the elevation changes along the path.',
            'You can also save or export the profile graph and related data for further analysis.'
          ]
        }
      ]
    },
    {
      id: 'admin-module',
      title: '7. Admin Module',
      overview: 'The Admin Module provides comprehensive system administration capabilities for managing users, modules, data, and platform configuration.',
      subsections: [
        {
          id: '7.1-user-management',
          title: '7.1 User Management',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/User Management.jpg', maxWidth: '65%', align: 'center' }},
            { type: 'paragraph', text:'You will be able to view the User Management option under Admin Module after logging in to the Portal.It allows admin to manage user registration, approval, and access for users like  **Data Viewers** and **Data Editors**.',},
            '**As Core Admin:** View the list of all user registration requests, view information of new user like Name, Email Address, Employee ID, and the business or project they requested access to, change the status of requests, create new users directly from the User Management module.',
            '**As Super Admin:** View the list of Data Editor Registration requests if approved by the core admin, view information of new user, change the status of requests, create new users directly.',
            '**As GSA Admin:** View the list of all user registration requests submitted by new users, including Data Viewers and Data Editors.'
          ]
        },
        {
          id: '7.2-module-management',
          title: '7.2 Module Management',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Module Management.jpg', maxWidth: '65%', align: 'center' }},
            { type: 'paragraph', text:'You will be able to view the Module Management option under Admin Module after logging in to the Portal. It allows Admin to assign specific modules and layers to new users (Data Viewers or Data Editors) based on their roles and responsibilities within the portal.'},
            '**As Core Admin:** Assign modules and layers to new users (Data Viewer/Data Editor) after they are registered and approved. Select the employee ID of the user from the available list, choose the appropriate modules and layers to assign based on their role, click the "Save" button to confirm.',
            '**As Super Admin:** Assign modules and layers to users, only after the user has been approved by the Core Admin. View modules and layers already assigned, make further changes as needed, and save updates.'
          ]
        },
        {
          id: '7.3-data-management',
          title: '7.3 Data Management',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Data Management.jpg', maxWidth: '65%', align: 'center' }},
            { type: 'paragraph', text:'You will be able to view the Data Management option under Admin Module after logging in to the Portal. It allows users to manage data update requests, track their status, and perform necessary actions based on their role within the portal.'},
            '**As Data Editor:** View the data update requests that you have submitted through the "Attribute Editing" functionality, track the status of each data update request you have shared.',
            '**As Core Admin:** View all data update requests submitted by all Data editors, change the status of requests based on the action taken, such as validating or approving requests.',
            '**As Super Admin:** View all data update requests submitted by Data Editor if approved by the Core Admin, change the status of requests, based on the action taken.',
            '**As GSA Admin:** View all data update requests submitted by Data Editor, track the progress of the requests.',
            '**Data Updation Status:** CA Validation In-Progress (under validation), SA Approval In-Progress (with Super Admin for approval), Published (approved and published), Rejected (upheld or denied).'
          ]
        },
        {
          id: '7.4-issue-feedback-management',
          title: '7.4 Issue & Feedback Management',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Issue and Feedback.jpg', maxWidth: '65%', align: 'center' }},
            { type: 'paragraph', text:'You will be able to view the issue and feedback management module after logging in to the portal.The Issue and Feedback Management module allows users to submit, track, and manage feedback related to data or platform issues.'},
            '**As Data Admin:** View the list of feedback that you have submitted, track the status of each feedback item you\'ve submitted.',
            '**As Super Admin, Core Admin, or GSA Admin:** View all feedback submissions made by all users, track the status of all feedback items across the system.',
            '**As Data Editor:** View all feedback, including details such as Module and Layer name, Feedback raised by (user) and Description/Justification, take action on feedback based on its justification and approval status.',
            '**Feedback Status:** Open (No action taken), In-Progress (changes to be made), Closed (updated data is published), Hold (kept on Hold with appropriate reason).'
          ]
        },
        {
          id: '7.5-help-support-management',
          title: '7.5 Help & Support Management',
          content: [
            { type: 'image', image: { url: 'assets/images/User_Manual/Help and Support.jpg', maxWidth: '65%', align: 'center' }},
            { type: 'paragraph', text: 'You will be able to view the Help & Support option under Admin Module after logging in to the Portal. This section provides access to messages and inquiries sent through the "Contact Us" section of the portal.' },
            {
              type: 'titled-section-item',
              title: 'As Data Editor and Data Viewer',
              showTitleBullet: true,
              descriptionListType: 'ordered',
              description: [
                'View the messages and inquiries that you have sent through the Contact Us section.',
                'Track the current status of each message or inquiry you\'ve submitted.'
              ]
            },
            {
              type: 'titled-section-item',
              title: 'As Super Admin',
              showTitleBullet: true,
              descriptionListType: 'ordered',
              description: [
                'View all messages and inquiries submitted by all users.',
                'Track the status of each user\'s message or inquiry.'
              ]
            },
            {
              type: 'titled-section-item',
              title: 'As Core Admin (CA) or GSA Admin (GSA)',
              showTitleBullet: true,
              descriptionListType: 'ordered',
              description: [
                'View all messages and inquiries submitted by all users.',
                'Change the status of messages or inquiries based on the action taken.'
              ]
            },
            {
              type: 'titled-section-item',
              title: 'Feedback Action & Status',
              descriptionListType: 'ordered',
              description: [
                'Open: No action taken on the feedback received.',
                'In-Progress: GSA Admin team or CA changes the status when action is taken on the support request.',
                'Closed: GSA Admin team or CA changes the status to Closed when the user\'s request or issue is fulfilled or resolved.',
                'Hold: GSA Admin team or CA changes the status to Hold with appropriate reason.'
              ]
            }
          ]
        }
      ]
    }
  ];

  constructor(
    private fb: FormBuilder, 
    private commonservice: CommonService, 
    private toastService: ToastService,
    private router: Router
  ) {
    this.helpForm = this.fb.group({
      name: ['', Validators.required],
      email_id: ['', [Validators.required, Validators.email]],
      message: ['', Validators.required],
      attachment: ['']
    });
  }

  ngOnInit(): void {
    // Initialize first section as expanded
    this.expandedSections = ['landing-page'];
  }

  ngOnDestroy(): void {
    // Clean up scroll timeout to prevent memory leaks
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    if (this.pendingHighlightFocusTimeout) {
      clearTimeout(this.pendingHighlightFocusTimeout);
    }
  }

  get filteredSections(): HelpSection[] {
    if (!this.searchQuery) {
      return this.helpSections;
    }
    
    const query = this.searchQuery.trim().toLowerCase();
    return this.helpSections.filter((section) =>
      this.sectionMatchesQuery(section, query)
    );
  }

  onSearchQueryChange(): void {
    const query = this.searchQuery.trim().toLowerCase();

    if (!query) {
      this.clearSearchNavigation();
      return;
    }

    const firstMatchSection = this.filteredSections[0];
    if (!firstMatchSection) {
      this.clearSearchNavigation();
      return;
    }

    const firstMatchingSubsection = firstMatchSection.subsections.find((subsection) =>
      this.subsectionMatchesQuery(subsection, query)
    );

    const targetId = firstMatchingSubsection?.id || firstMatchSection.id;
    this.scrollToSection(targetId);
    this.scheduleHighlightFocus(targetId);
  }

  goToPreviousSearchMatch(): void {
    if (this.searchMatchCount === 0) {
      return;
    }

    const previousIndex =
      this.searchMatchIndex <= 0 ? this.searchMatchCount - 1 : this.searchMatchIndex - 1;
    this.focusSearchMatch(previousIndex);
  }

  goToNextSearchMatch(): void {
    if (this.searchMatchCount === 0) {
      return;
    }

    const nextIndex =
      this.searchMatchIndex >= this.searchMatchCount - 1 ? 0 : this.searchMatchIndex + 1;
    this.focusSearchMatch(nextIndex);
  }

  toggleSection(sectionId: string): void {
    if (this.expandedSections.includes(sectionId)) {
      this.expandedSections = this.expandedSections.filter(id => id !== sectionId);
    } else {
      this.expandedSections.push(sectionId);
    }
  }

  isSectionExpanded(sectionId: string): boolean {
    return this.expandedSections.includes(sectionId);
  }

  isStringContent(item: ContentItem): boolean {
    return typeof item === 'string';
  }

  isBadgeContent(item: ContentItem): boolean {
    return typeof item === 'object' && 'type' in item && item.type === 'badge';
  }

  isParagraphContent(item: ContentItem): boolean {
    return typeof item === 'object' && 'type' in item && item.type === 'paragraph';
  }

  isImageContent(item: ContentItem): boolean {
    return typeof item === 'object' && 'type' in item && item.type === 'image';
  }

  isVideoContent(item: ContentItem | TitledSectionDescriptionItem): boolean {
    return typeof item === 'object' && 'type' in item && item.type === 'video';
  }

  isTitledSectionItem(item: ContentItem): boolean {
    return typeof item === 'object' && 'type' in item && item.type === 'titled-section-item';
  }

  // Check if image is inline (i.e., preceded by text, making it part of a sentence)
  isInlineImage(item: ContentItem, index: number, items: ContentItem[]): boolean {
    if (!this.isImageContent(item)) {
      return false;
    }
    // Image is inline if it's preceded by text
    return index > 0 && this.isStringContent(items[index - 1]);
  }

  shouldRenderAsListItem(item: ContentItem, index: number, items: ContentItem[]): boolean {
    // Skip badges - they're rendered inline with text
    if (this.isBadgeContent(item)) {
      return false;
    }
    
    // Skip inline images - they're rendered inline with text
    if (this.isImageContent(item) && index > 0 && this.isStringContent(items[index - 1])) {
      return false;
    }
    
    // Skip text that comes immediately after a badge/image (it's combined in the previous item)
    if (this.isStringContent(item) && index > 0) {
      const prevItem = items[index - 1];
      if (this.isBadgeContent(prevItem) || (this.isImageContent(prevItem) && index > 1 && this.isStringContent(items[index - 2]))) {
        return false;
      }
    }
    
    // Render titled-section-items and all other types
    return true;
  }

  renderTextWithBoldSteps(text: string): string {
    // This is just for reference - actual bold rendering happens in template
    return text;
  }

  formatTextWithBold(text: string): string {
    const escapedText = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const highlightedText = this.highlightSearchMatches(escapedText);

    return highlightedText.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  formatHighlightedText(text: string): string {
    const escapedText = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return this.highlightSearchMatches(escapedText);
  }

  isStepText(item: ContentItem): boolean {
    return typeof item === 'string' && (item as string).includes('Step');
  }

  getStepLabel(item: ContentItem): string {
    if (typeof item === 'string') {
      const text = item as string;
      const colonIndex = text.indexOf(':');
      return colonIndex !== -1 ? text.substring(0, colonIndex + 1) : '';
    }
    return '';
  }

  getStepContent(item: ContentItem): string {
    if (typeof item === 'string') {
      const text = item as string;
      const colonIndex = text.indexOf(':');
      return colonIndex !== -1 ? text.substring(colonIndex + 1) : text;
    }
    return '';
  }

  // Helper methods for template to check description type
  isStringDescription(description: string | TitledSectionDescriptionLine[]): boolean {
    return typeof description === 'string';
  }

  isArrayDescription(description: string | TitledSectionDescriptionLine[]): boolean {
    return Array.isArray(description);
  }

  isDescriptionLineArray(
    item: TitledSectionDescriptionLine
  ): item is TitledSectionDescriptionItem[] {
    return Array.isArray(item);
  }

  hasDescriptionLabel(item: TitledSectionDescriptionItem): boolean {
    return typeof item === 'string' && item.includes(':');
  }

  getDescriptionLabel(item: TitledSectionDescriptionItem): string {
    if (typeof item !== 'string') {
      return '';
    }

    const colonIndex = item.indexOf(':');
    return colonIndex !== -1 ? item.substring(0, colonIndex + 1) : item;
  }

  getDescriptionContent(item: TitledSectionDescriptionItem): string {
    if (typeof item !== 'string') {
      return '';
    }

    const colonIndex = item.indexOf(':');
    return colonIndex !== -1 ? item.substring(colonIndex + 1) : '';
  }

  scrollToSection(sectionId: string): void {
    this.activeSection = sectionId;
    this.mobileMenuOpen = false;
    this.pendingScrollTarget = sectionId;
    
    // Check if this is a subsection and expand its parent section if needed
    const parentSection = this.helpSections.find(section => 
      section.subsections.some(subsection => subsection.id === sectionId)
    );
    
    if (parentSection && !this.expandedSections.includes(parentSection.id)) {
      // Expand the parent section
      this.expandedSections.push(parentSection.id);
      // Wait a bit longer for the section to expand before scrolling
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          this.scrollElementIntoPosition(element);
        }
      }, 200);
    } else {
      // Normal scroll for sections or already expanded subsections
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          this.scrollElementIntoPosition(element);
        }
      }, 100);
    }
  }

  private scrollElementIntoPosition(element: HTMLElement): void {
    const topOffset = 90;
    const tolerance = 8;
    let attempts = 0;
    const maxAttempts = 12;

    if (this.pendingScrollAlignment) {
      clearInterval(this.pendingScrollAlignment);
      this.pendingScrollAlignment = null;
    }

    const alignToTarget = (behavior: ScrollBehavior) => {
      const elementTop = element.getBoundingClientRect().top;
      const delta = elementTop - topOffset;

      if (Math.abs(delta) <= tolerance) {
        if (this.pendingScrollAlignment) {
          clearInterval(this.pendingScrollAlignment);
          this.pendingScrollAlignment = null;
        }
        this.pendingScrollTarget = null;
        return;
      }

      window.scrollTo({
        top: Math.max(window.pageYOffset + delta, 0),
        behavior
      });
    };

    alignToTarget('smooth');

    this.pendingScrollAlignment = setInterval(() => {
      attempts++;
      alignToTarget('auto');

      if (attempts >= maxAttempts) {
        clearInterval(this.pendingScrollAlignment);
        this.pendingScrollAlignment = null;
        this.pendingScrollTarget = null;
      }
    }, 180);
  }

  handleMediaLoad(): void {
    if (!this.pendingScrollTarget) {
      return;
    }

    const element = document.getElementById(this.pendingScrollTarget);
    if (element) {
      this.scrollElementIntoPosition(element);
    }
  }

  @HostListener('window:scroll', [])
  handleScroll(): void {
    // Use requestAnimationFrame for smoother performance
    if (!this.ticking) {
      window.requestAnimationFrame(() => {
        this.updateScrollState();
        this.ticking = false;
      });
      this.ticking = true;
    }
  }

  private updateScrollState(): void {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    // Prevent calculation issues at boundaries
    if (scrollHeight <= 0) {
      this.readProgress = 0;
      return;
    }
    
    // Calculate with boundary protection
    const progress = (scrollTop / scrollHeight) * 100;
    this.readProgress = Math.min(Math.max(progress, 0), 100);
    this.showBackToTop = scrollTop > 400;

    // Throttle the active section update
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
    
    this.scrollTimeout = setTimeout(() => {
      this.updateActiveSection();
    }, 100);
  }

  private updateActiveSection(): void {
    // Update active section based on scroll position
    const sections = document.querySelectorAll('.help-section');
    let foundActiveSection = false;
    
    sections.forEach((section: any) => {
      const rect = section.getBoundingClientRect();
      if (!foundActiveSection && rect.top >= 0 && rect.top <= 200) {
        if (this.activeSection !== section.id) {
          this.activeSection = section.id;
        }
        foundActiveSection = true;
      }
    });
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onBackToHome(): void {
    this.router.navigate(['/home']);
  }

  handleDownloadPDF(): void {
    // Create comprehensive text content
    let pdfContent = `ADANI MIS DASHBOARD - COMPLETE USER GUIDE\n`;
    pdfContent += `================================================================\n\n`;
    pdfContent += `TABLE OF CONTENTS\n`;
    pdfContent += `----------------------------------------------------------------\n`;

    this.helpSections.forEach((section) => {
      pdfContent += `${section.title}\n`;
      section.subsections.forEach(sub => {
        pdfContent += `  ${sub.title}\n`;
      });
      pdfContent += '\n';
    });

    pdfContent += `\n\nDETAILED GUIDE\n`;
    pdfContent += `================================================================\n\n`;

    this.helpSections.forEach((section) => {
      pdfContent += `${section.title}\n`;
      pdfContent += `${'='.repeat(section.title.length)}\n\n`;
      pdfContent += `Overview: ${section.overview}\n\n`;
      
      section.subsections.forEach((subsection) => {
        pdfContent += `${subsection.title}\n`;
        pdfContent += `${'-'.repeat(subsection.title.length)}\n`;
        subsection.content.forEach(item => {
          pdfContent += `• ${item}\n`;
        });
        pdfContent += '\n';
      });
      pdfContent += '\n\n';
    });

    pdfContent += `\n\nGenerated on: ${new Date().toLocaleDateString('en-IN')}\n`;
    pdfContent += `© ${new Date().getFullYear()} Adani Group. All rights reserved.`;

    // Create and download the file
    const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Adani_MIS_User_Guide_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    this.toastService.show('Success', 'User Guide downloaded successfully', 'success');
  }

  toggleContactSupport(): void {
    this.showContactModal = !this.showContactModal;
    if (!this.showContactModal) {
      this.submitted = false;
    }
  }

  closeContactModal(): void {
    this.showContactModal = false;
    this.submitted = false;
  }

  onChangeFile(event: any) {
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only PDF, JPG, or PNG files are allowed.', 'error');
        this.helpForm.get('attachment')?.reset();
        this.file = undefined;
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
        this.helpForm.get('attachment')?.reset();
        this.file = undefined;
        return;
      }
      this.file = file;
    }
  }

  onSubmit() {
    if (this.helpForm.valid) {
      var form_data = new FormData();
      var json_data = this.helpForm.value;
      delete json_data['attachment'];
      form_data.append("data", JSON.stringify(json_data));
      if (this.file != undefined) {
        form_data.append("file", this.file);
      }
      this.commonservice.add_help_support(form_data).subscribe((data: any) => {
        if (data.responseCode == 200) {
          this.submitted = true;
          this.toastService.show('Success', data.responseMessage, 'success');
          setTimeout(() => {
            this.helpForm.reset();
            this.file = undefined;
            this.closeContactModal();
          }, 3000);
        }
        else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    }
  }

  // Helper method to check if subsection has special last 2 items
  hasSpecialLastTwoItems(subsectionId: string): boolean {
    return subsectionId === '2.1-forgot-password';
  }

  // Get the last 2 items for special rendering
  getLastTwoItemsCount(content: any[]): number {
    return this.hasSpecialLastTwoItems('2.1-forgot-password') ? 2 : 0;
  }

  // Check if item should be skipped (because it's rendered specially at the bottom)
  shouldSkipItem(item: any, index: number, content: any[], subsectionId: string): boolean {
    if (!this.hasSpecialLastTwoItems(subsectionId)) {
      return false;
    }
    const lastTwoStartIndex = content.length - 2;
    return index >= lastTwoStartIndex;
  }

  // Get formatted last two items as a single sentence with highlights
  getFormattedLastTwoItems(): string {
    return 'A success message will be displayed: <span class="highlight-green">Your Password has been changed successfully</span>. <span class="highlight-green">Click on LOGIN</span> to return to the Login Page.';
  }

  // Check if subsection has special note (for user registration)
  hasSpecialNote(subsectionId: string): boolean {
    return subsectionId === '3.1-registration-details';
  }

  private scheduleHighlightFocus(anchorId: string): void {
    if (this.pendingHighlightFocusTimeout) {
      clearTimeout(this.pendingHighlightFocusTimeout);
    }

    this.pendingHighlightFocusTimeout = setTimeout(() => {
      this.refreshSearchMatchState();
      this.focusFirstHighlightWithin(anchorId);
    }, 350);
  }

  private focusFirstHighlightWithin(anchorId: string): void {
    const anchorElement = document.getElementById(anchorId);
    if (!anchorElement) {
      return;
    }

    const firstHighlight = anchorElement.querySelector('.search-highlight') as HTMLElement | null;
    if (!firstHighlight) {
      return;
    }

    const matches = this.getSearchHighlightElements();
    const firstMatchIndex = matches.findIndex((match) => match === firstHighlight);
    this.focusSearchMatch(firstMatchIndex >= 0 ? firstMatchIndex : 0);
  }

  private highlightSearchMatches(text: string): string {
    const query = this.searchQuery.trim();
    if (!query) {
      return text;
    }

    const queryPattern = this.escapeRegExp(query);
    return text.replace(new RegExp(`(${queryPattern})`, 'gi'), '<mark class="search-highlight">$1</mark>');
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private refreshSearchMatchState(): void {
    const matches = this.getSearchHighlightElements();
    this.searchMatchCount = matches.length;

    if (!matches.length) {
      this.searchMatchIndex = -1;
      return;
    }

    if (this.searchMatchIndex < 0 || this.searchMatchIndex >= matches.length) {
      this.searchMatchIndex = 0;
    }

    this.updateActiveSearchHighlight(matches, this.searchMatchIndex);
  }

  private focusSearchMatch(index: number): void {
    const matches = this.getSearchHighlightElements();
    if (!matches.length || index < 0 || index >= matches.length) {
      this.clearSearchNavigation();
      return;
    }

    this.searchMatchCount = matches.length;
    this.searchMatchIndex = index;
    this.updateActiveSearchHighlight(matches, index);

    const activeMatch = matches[index];
    const topOffset = 140;
    const highlightTop = window.pageYOffset + activeMatch.getBoundingClientRect().top - topOffset;

    window.scrollTo({
      top: Math.max(highlightTop, 0),
      behavior: 'smooth'
    });
  }

  private updateActiveSearchHighlight(matches: HTMLElement[], activeIndex: number): void {
    matches.forEach((match, index) => {
      match.classList.toggle('search-highlight-active', index === activeIndex);
    });
  }

  private getSearchHighlightElements(): HTMLElement[] {
    return Array.from(document.querySelectorAll('.search-highlight')) as HTMLElement[];
  }

  private clearSearchNavigation(): void {
    this.searchMatchIndex = -1;
    this.searchMatchCount = 0;
    this.updateActiveSearchHighlight(this.getSearchHighlightElements(), -1);
  }

  private sectionMatchesQuery(section: HelpSection, query: string): boolean {
    return (
      section.title.toLowerCase().includes(query) ||
      section.overview.toLowerCase().includes(query) ||
      this.contentItemsContainQuery(section.introContent, query) ||
      section.subsections.some((subsection) => this.subsectionMatchesQuery(subsection, query))
    );
  }

  private subsectionMatchesQuery(subsection: SubSection, query: string): boolean {
    return (
      subsection.title.toLowerCase().includes(query) ||
      this.contentItemsContainQuery(subsection.content, query)
    );
  }

  private contentItemsContainQuery(items: ContentItem[] | undefined, query: string): boolean {
    if (!items?.length) {
      return false;
    }

    return items.some((item) => this.contentItemMatchesQuery(item, query));
  }

  private contentItemMatchesQuery(item: ContentItem, query: string): boolean {
    if (typeof item === 'string') {
      return item.toLowerCase().includes(query);
    }

    switch (item.type) {
      case 'badge':
      case 'paragraph':
        return item.text.toLowerCase().includes(query);
      case 'titled-section-item':
        return (
          item.title.toLowerCase().includes(query) ||
          (item.titleSuffix?.toLowerCase().includes(query) ?? false) ||
          this.descriptionMatchesQuery(item.description, query)
        );
      default:
        return false;
    }
  }

  private descriptionMatchesQuery(
    description: string | TitledSectionDescriptionLine[],
    query: string
  ): boolean {
    if (typeof description === 'string') {
      return description.toLowerCase().includes(query);
    }

    return description.some((line) => {
      if (Array.isArray(line)) {
        return line.some((part) => this.descriptionItemMatchesQuery(part, query));
      }

      return this.descriptionItemMatchesQuery(line, query);
    });
  }

  private descriptionItemMatchesQuery(
    item: TitledSectionDescriptionItem,
    query: string
  ): boolean {
    return typeof item === 'string' ? item.toLowerCase().includes(query) : false;
  }
}
