### **ResponsiveColumnsDirective**

#### **Introduction**

- **Purpose**: Enhance responsiveness in Angular applications by dynamically adjusting column classes based on predefined device-specific classes.

#### **Directive Overview**

- **Name**: `ResponsiveColumnsDirective`
- **Selector**: `[bootstrapColumns]`

#### **Key Features**

1. **Dynamic Class Application**:
   - Adjusts column classes based on parent element classes.
   - Supports multiple device-specific configurations (`desktop`, `laptop`, `pad`, `mobile`).

2. **Bootstrap Integration**:
   - Utilizes Bootstrap's grid system (`col-*`, `col-md-*`, `col-lg-*`, `col-xl-*`).

3. **Automatic Class Removal**:
   - Removes device-specific classes after processing to avoid conflicts.


#### **Usage Example**

**HTML Structure**:
```html
<div class="row mobile-2 pad-3 laptop-4 desktop-6" bootstrapColumns>
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
  <div>Item 4</div>
</div>
```

**Explanation**:
- **Row Element**: The `row` class must be present.
- **Device Classes**: `mobile-2`, `pad-3`, `laptop-4`, `desktop-6` are used to define how columns should be structured for different devices.
- **Directive Application**: The `bootstrapColumns` directive processes these classes and adjusts the children accordingly.

**Resulting Structure**:
```html
<div class="row" bootstrapColumns>
  <div class=”col-6 col-md-4 col-lg-3 col-xl-2”>Item 1</div>
  <div class=”col-6 col-md-4 col-lg-3 col-xl-2”>Item 2</div>
  <div class=”col-6 col-md-4 col-lg-3 col-xl-2”>Item 3</div>
  <div class=”col-6 col-md-4 col-lg-3 col-xl-2”>Item 4</div>
</div>
```
- On a mobile device, each child element will have `col-6`.
- On a tablet, each child element will have `col-md-4`.
- On a laptop, each child element will have `col-lg-3`.
- On a desktop, each child element will have `col-xl-2`.

#### **Conclusion**

- **Benefits**: This directive simplifies the process of making layouts responsive without manually adding numerous classes.
- **Flexibility**: Easily extendable for additional device types or grid configurations.
- **Integration**: Seamlessly integrates with Bootstrap's grid system, providing a consistent and reliable responsive layout.