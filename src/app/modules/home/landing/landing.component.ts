import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../common/services/common.service';
import { Panels } from '../../home/landing/Panel'
import { Router } from '@angular/router';
import { HomeLayoutComponent } from '../../../layout/home-layout/home-layout.component';
import { DevelopmentService } from '../../../common/services/development.service';
import { FilterPipe } from 'ngx-filter-pipe';
import { environment } from '../../../../environments/environment.development';
import { slides } from './landing.component.data';

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent implements OnInit {
[x: string]: any;
  panels = [];
  listGroup: any[] = [];
  greenEnergy: any[] = [];
  manufacturing: any[] = [];
  activePanel: string = 'collapsePorts';
  activeGroup: string = null;
  visiblePanels: any[];
  disableLeftButton: boolean = true;
  disableRightButton: boolean = false;
  ports_click: boolean = false;
  myVideo: any;
  slides = slides;
  togglePanel(panelId: string, icon: any) {   
    this.portFilter = { name: '' };
    this.searched_value = '';
    if(this.activeGroup != null){
      this.activeGroup = null;
    }
    
    if (this.activePanel !== panelId) {
      this.activePanel = panelId;      
    }
    this.ports_click = false;
    if (icon != "ports" && icon != "green-energy" && icon != "manufacturing") {

      var form_data = {
        "group_id": icon
      }

      this.commonservice.get_dynamic_svg_by_business(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.svg_point_arr = data.data;
          this.DS.initializeTooltips();
        }
      }, (error: any) => {
      });



    }
    else {
      this.svg_point_arr = [];
    }

  }

  svg_point_arr: any = []

  /*
  getRandomList() {
    const cities = [
      'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai',
      'Kolkata', 'Surat', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
      'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna',
      'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad',
      'Meerut', 'Rajkot', 'Kalyan-Dombivli', 'Vasai-Virar', 'Varanasi',
      'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad',
      'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada',
      'Jodhpur', 'Madurai', 'Raipur', 'Kota', 'Guwahati', 'Chandigarh', 'Solapur'
    ];

    const statuses = ['completed', 'in-progress', 'not-started'];

    let list = [];
    let itemCount = Math.floor(Math.random() * 6) + 10; // Random number between 10 and 15

    for (let i = 1; i <= itemCount; i++) {
      list.push({
        id: i.toString().padStart(2, '0'),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        name: cities[Math.floor(Math.random() * cities.length)]
      });
    }

    return list;
  }*/

  portFilter: any = { name: '' };

  constructor(private commonservice: CommonService, private router: Router, public home: HomeLayoutComponent, 
    private DS: DevelopmentService , private filterPipe: FilterPipe) {

  }

  isclickCollapse: boolean = true;
  isclicked: boolean = false;
  ngOnInit(): void {
    /*
    this.panels = [
      {
        title: 'Ports & SEZ',
        image: 'assets/images/svg/world-india-map.svg',
        list: this.getRandomList(),
        id: 'collapsePorts',
        icon: 'ports'
      },
      {
        title: 'Airport',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseAirport',
        icon: 'airport'
      },
      {
        title: 'Cement',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseCement',
        icon: 'cement'
      },
      {
        title: 'ADANI CONNEX',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseADANICONNEX',
        icon: 'building'
      },
      {
        title: 'Power',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapsePower',
        icon: 'power'
      },
      {
        title: 'New Industries',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseThermal',
        icon: 'energy'
      },
      {
        title: 'Green Energy',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseGreenEnergy',
        icon: 'green-energy'
      },
      {
        title: 'Defence',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseManufacturing',
        icon: 'plane'
      },
      {
        title: 'Energy Solution',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseDataCenter',
        icon: 'pole'
      },
      {
        title: 'Copper',
        image: 'assets/images/svg/map-india.svg',
        list: this.getRandomList(),
        id: 'collapseCopper',
        icon: 'copper'
      }
    ];*/
    this.initiallizeBusinesses();    
    //this.filterPanels();
  }
  getRandomList() {
    const cities = [
      'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai',
      'Kolkata', 'Surat', 'Pune', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur',
      'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad', 'Patna',
      'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad',
      'Meerut', 'Rajkot', 'Kalyan-Dombivli', 'Vasai-Virar', 'Varanasi',
      'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad',
      'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada',
      'Jodhpur', 'Madurai', 'Raipur', 'Kota', 'Guwahati', 'Chandigarh', 'Solapur'
    ];

    const statuses = ['completed', 'in-progress', 'not-started'];

    let list = [];
    let itemCount = Math.floor(Math.random() * 6) + 10; // Random number between 10 and 15

    for (let i = 1; i <= itemCount; i++) {
      list.push({
        id: i.toString().padStart(2, '0'),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        name: cities[Math.floor(Math.random() * cities.length)]
      });
    }

    return list;
  }


  initiallizeBusinesses() {
    this.commonservice.get_business_and_project().subscribe((response: any) => {
      if (response.responseCode === 200) {
        //this.panels = Panels;
        this.listGroup = [];
        this.panels = [];
        this.greenEnergy = [];

        response.data.forEach((result, index) => {
          if (result.business_id == 1 || result.business_id == 2) {
            let name = response.data[index].icon;
            let id = response.data[index].icon;
            this.listGroup.push({ 'id': id, 'name': name, 'list': response.data[index].list });
            if (result.business_id == 2) {
              //this.panels.push({'title':result.title,'image':result.image,'id':result.id,'icon':result.icon,'listGroup':this.listGroup});
              this.panels.push({ 'title': response.data[0].title, 'image': response.data[0].image, 'id': response.data[0].id, 'icon': response.data[0].icon, 'listGroup': this.listGroup });
            }
          } else if (result.business_id == 6) { // Green Energy
            if (response.data[index].list.length > 0) {
              const solarEnergyList: any[] = [];
              const windEnergyList: any[] = [];
              const hybridEnergyList: any[] = [];
              response.data[index].list.forEach(item => {
                if (item.sub_category === "Solar Energy") {
                  solarEnergyList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                } else if (item.sub_category === "Wind Energy") {
                  windEnergyList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                } else {
                  if(item.project_id == 224){
                  hybridEnergyList.push({ 'project_id':item.project_id,'name': item.name, 'sub_category': item.sub_category, 'status': item.status, 'latitude': item.latitude, 'longitude': item.longitude, 'service_url': item.service_url });
                  }else{
                    hybridEnergyList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                  }

                }
              })
              this.greenEnergy.push({ 'id': 'solar', 'name': 'solar', "list": solarEnergyList });
              this.greenEnergy.push({ 'id': 'wind', 'name': 'wind', "list": windEnergyList });
              this.greenEnergy.push({ 'id': 'hybrid', 'name': 'hybrid', "list": hybridEnergyList });
              this.panels.push({ 'title': response.data[5].title, 'image': response.data[5].image, 'id': response.data[5].id, 'icon': response.data[5].icon, 'listGroup': this.greenEnergy });
            }
          } else if (result.business_id == 7) { // Manufacturing            
            if (response.data[index].list.length > 0) {
              const solarManufacturingList: any[] = [];
              const windManufacturingList: any[] = [];
              const copperManufacturingList: any[] = [];
              response.data[index].list.forEach(item => {
                if (item.sub_category === "Solar Manufacturing") {
                  solarManufacturingList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                } else if (item.sub_category === "Wind Manufacturing") {
                  windManufacturingList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                } else {
                  copperManufacturingList.push({ 'name': item.name, 'sub_category': item.sub_category, 'status': item.status });
                }
              })
              this.manufacturing.push({ 'id': 'solarManufacturing', 'name': 'solar Manufacturing', "list": solarManufacturingList });
              this.manufacturing.push({ 'id': 'windManufacturing', 'name': 'wind Manufacturing', "list": windManufacturingList });
              this.manufacturing.push({ 'id': 'copperManufacturing', 'name': 'copper Manufacturing', "list": copperManufacturingList });
              this.panels.push({ 'title': response.data[6].title, 'image': response.data[6].image, 'id': response.data[6].id, 'icon': response.data[6].icon, 'listGroup': this.manufacturing });
            }
          }
          else {
            this.panels.push(response.data[index]);
          }
        });
        this.filterPanels();
      }
    });
  }
  currentIndex: number = 0; // Keeps track of the current position

  scrollLeft(): void {
    this.currentIndex--;
    this.filterPanels();
  }

  scrollRight(): void {
    this.currentIndex++;
    this.filterPanels();
  }

  filterPanels(): void {
    const activeIndex = this.getActivePanelIndex();
    let startIndex = this.currentIndex;
    let endIndex = this.currentIndex + 5;
    this.visiblePanels = this.panels.slice(startIndex, endIndex + 1);
    if (activeIndex < startIndex) {
      // this.visiblePanels.shift();
      // this.visiblePanels.unshift(this.panels[activeIndex]);
      this.activePanel = this.visiblePanels[0].id;
    } else if (activeIndex > endIndex) {
      // this.visiblePanels.pop();
      // this.visiblePanels.push(this.panels[activeIndex]);
      this.activePanel = this.visiblePanels[5].id;
    }
    this.disableLeftButton = this.currentIndex === 0;
    this.disableRightButton = this.currentIndex + 5 >= this.panels.length - 1;
  }



  getActivePanelIndex(): number {
    return this.panels.findIndex(panel => panel.id === this.activePanel);
  }
  // Function to set active panel
  setActivePanel(panelId: string): void {
    this.activePanel = (this.activePanel === panelId) ? null : panelId; // Toggle active panel
  }

  // Function to set active group inside a panel
  setActiveGroup(panelId: string, groupId: string): void {
    //this.isclickCollapse = true;
    if (this.activePanel === panelId) {
      this.activeGroup = (this.activeGroup === groupId) ? null : groupId; // Toggle active group

      if(this.activeGroup == 'ports'){
        this.ports_click = true;
      }
      else{
        this.ports_click = false;
      }

      if (this.activeGroup === groupId) {

        var form_data = {
          "group_id": groupId
        }

        this.commonservice.get_dynamic_svg_by_business(form_data).subscribe((data: any) => {
          if (data.responseCode === 200) {
            this.svg_point_arr = data.data;
            this.DS.initializeTooltips();
          }
        }, (error: any) => {
        });

      }
      else {
        this.svg_point_arr = [];
      }

    }

  }

  goto_projectPlan(lat: any , long: any , project_id: any , project_name: any,service_url:any) {
    //   if(project_name == 'Vizhinjam Port'){      
    //   if(localStorage.getItem("token") != null && localStorage.getItem("token") != undefined){
    //     this.router.navigate(['/', 'project-plan']);
    //   }
    //   else{
    //     localStorage.setItem("from" , "sidePanel");
    //     this.router.navigate(['/', 'auth']);
    //   }
    // }
    if(lat && long && project_id){      
      if(localStorage.getItem("token") != null && localStorage.getItem("token") != undefined){      
        localStorage.setItem("project_lat" , lat);
        localStorage.setItem("project_long" , long);
        localStorage.setItem("project_id" , project_id);
        localStorage.setItem("project_name" , project_name);
        localStorage.setItem("service_url" , service_url);
        if(project_id == 224){
          this.router.navigate(['/', 'khavda-plan']);
        }else{
        this.router.navigate(['/', 'project-plan']);
        }
      }
      else{
        localStorage.setItem("project_id" , project_id);
        localStorage.setItem("project_lat" , lat);
        localStorage.setItem("project_long" , long);
        localStorage.setItem("project_name" , project_name);
        localStorage.setItem("from" , "sidePanel");
        localStorage.setItem("service_url" , service_url);
        this.router.navigate(['/', 'auth']);
      }
    }
  
    }

  searched_value: any = '';

  onSearchport(event: any){
    console.log(event);
    this.portFilter.name = event.target.value;
  }

  goto_project_site(event: any){
    if(event.target.attributes["lat"].value != "" && event.target.attributes["lat"].value != null && event.target.attributes["long"].value != "" &&
      event.target.attributes["lat"].value != null){
        if(localStorage.getItem("token") != null && localStorage.getItem("token") != undefined){
          localStorage.setItem("project_lat" , event.target.attributes["lat"].value);
          localStorage.setItem("project_long" , event.target.attributes["long"].value);
          localStorage.setItem("project_name" , event.target.attributes["project_name"].value);
          localStorage.setItem("project_id" , event.target.attributes["project_id"].value);
          localStorage.setItem("service_url" , event.target.attributes["service_url"].value);
          if(event.target.attributes["project_id"].value == '224'){
            this.router.navigate(['/', 'khavda-plan']);
          }else{
            this.router.navigate(['/', 'project-plan']);
          }
        }
        else{
          localStorage.setItem("project_lat" , event.target.attributes["lat"].value);
          localStorage.setItem("project_long" , event.target.attributes["long"].value);
          localStorage.setItem("project_name" , event.target.attributes["project_name"].value);
          localStorage.setItem("project_id" , event.target.attributes["project_id"].value);
          localStorage.setItem("service_url" , event.target.attributes["service_url"].value);
          this.router.navigate(['/', 'auth']);
        }
        //this.router.navigate(['/', 'project-plan']);

      }
  }

  // restartVideo(){
  //   const videoPlayer: any = document.getElementById('adaniVideoPlayer');
  //   videoPlayer.pause();
  //   videoPlayer.currentTime = 0;

  //   this.myVideo = environment.baseUrl  + '/project/getfile/egovernance/sample.mp4';


  // }

  video_onClick: boolean = false;
  restartVideo(){


    this.video_onClick = !this.video_onClick;
    const videoPlayer: any = document.getElementById('adaniVideoPlayer');

    if(this.video_onClick){  
    videoPlayer.play();
    videoPlayer.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
    }
    else{
    videoPlayer.pause();
    videoPlayer.currentTime = 0;
    }
    this.myVideo = environment.baseUrl  + '/project/getfile/egovernance/sample.mp4';


  }

}

