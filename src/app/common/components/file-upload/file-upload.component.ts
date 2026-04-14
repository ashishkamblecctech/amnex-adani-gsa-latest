import { Component, forwardRef, Renderer2, ElementRef, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true
    }
  ]
})
export class FileUploadComponent implements ControlValueAccessor {
  @Input() multiple: boolean = false;
  @Input() acceptedFileTypes: string[] = [];
  files: File[] = [];
  isDisabled: boolean = false;
  @Output() clearFilesEvent = new EventEmitter<void>(); // Add this line
  @ViewChild('fileInput') fileInput: ElementRef;
  private onChange: (files: File[]) => void = () => { };
  private onTouched: () => void = () => { };
  constructor(private renderer: Renderer2, private el: ElementRef) { }

  writeValue(files: File[]): void {
    this.files = files || [];
    this.displayFileNames();
  }

  registerOnChange(fn: (files: File[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const selectedFiles: File[] = Array.from(input.files);
      this.files = this.filterFiles(selectedFiles); // Filter files based on accepted file types
      this.onChange(this.files);
      this.displayFileNames();
      this.onTouched();
    }
  }

  clearFiles(): void {
    this.files = [];
    this.onChange(this.files);
    const fileInput = this.el.nativeElement.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.value = '';
    }
    this.displayFileNames();
    this.clearFilesEvent.emit(); // Emit event when files are cleared
  }

  displayFileNames(): void {
    const fileNamesContainer = this.el.nativeElement.querySelector('.file-names-container');
    fileNamesContainer.innerHTML = '';

    if (this.files.length > 0) {
      if (this.files.length > 1) {
        const fileList = this.renderer.createElement('ul');
        this.renderer.addClass(fileList, 'list-unstyled');
        this.renderer.addClass(fileList, 'w-auto');
        this.renderer.addClass(fileList, 'overflow-hidden');
        this.files.forEach(file => {
          const fileNameListItem = this.renderer.createElement('li');
          this.renderer.addClass(fileNameListItem, 'text-truncate');
          this.renderer.addClass(fileNameListItem, 'fw-bold');
          this.renderer.addClass(fileNameListItem, 'me-3');
          this.renderer.setProperty(fileNameListItem, 'textContent', file.name);
          this.renderer.setAttribute(fileNameListItem, 'title', file.name);
          this.renderer.appendChild(fileList, fileNameListItem);
        });
        const clearButton = this.renderer.createElement('button');
        this.renderer.setProperty(clearButton, 'textContent', 'Clear');
        this.renderer.setAttribute(clearButton, 'type', 'button');
        this.renderer.addClass(clearButton, 'btn');
        this.renderer.addClass(clearButton, 'btn-danger');
        this.renderer.addClass(clearButton, 'btn-sm');
        this.renderer.addClass(clearButton, 'ms-auto');
        this.renderer.addClass(clearButton, 'mb-auto');
        this.renderer.listen(clearButton, 'click', () => this.clearFiles());
        this.renderer.appendChild(fileNamesContainer, fileList);
        this.renderer.appendChild(fileNamesContainer, clearButton);
      } else {
        const fileNameSpan = this.renderer.createElement('span');
        this.renderer.setProperty(fileNameSpan, 'textContent', this.files[0].name);
        this.renderer.addClass(fileNameSpan, 'd-block');
        this.renderer.addClass(fileNameSpan, 'me-3');
        this.renderer.addClass(fileNameSpan, 'text-truncate');
        this.renderer.addClass(fileNameSpan, 'fw-bold');
        this.renderer.setAttribute(fileNameSpan, 'title', this.files[0].name);
        this.renderer.appendChild(fileNamesContainer, fileNameSpan);
        const clearButton = this.renderer.createElement('button');
        this.renderer.setProperty(clearButton, 'textContent', 'Clear');
        this.renderer.setAttribute(clearButton, 'type', 'button');
        this.renderer.addClass(clearButton, 'btn');
        this.renderer.addClass(clearButton, 'btn-danger');
        this.renderer.addClass(clearButton, 'btn-sm');
        this.renderer.addClass(clearButton, 'ms-auto');
        this.renderer.listen(clearButton, 'click', () => this.clearFiles());
        this.renderer.appendChild(fileNamesContainer, clearButton);
      }
    } else {
      const uploadButton = this.renderer.createElement('button');
      this.renderer.setProperty(uploadButton, 'textContent', 'Upload File');
      this.renderer.setAttribute(uploadButton, 'type', 'button');
      this.renderer.addClass(uploadButton, 'btn');
      this.renderer.addClass(uploadButton, 'btn-dark');
      this.renderer.listen(uploadButton, 'click', () => this.fileInput.nativeElement.click());
      this.renderer.appendChild(fileNamesContainer, uploadButton);
    }
  }
  private filterFiles(files: File[]): File[] {
    if (this.acceptedFileTypes.length === 0) {
      return files; // If no specific file types are accepted, return all files
    }
    return files.filter(file => {
      const fileType = `.${file.name.split('.').pop()}`;
      return this.acceptedFileTypes.includes(fileType.toLowerCase());
    });
  }
}
