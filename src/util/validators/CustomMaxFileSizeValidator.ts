import {
  MaxFileSizeValidator,
  MaxFileSizeValidatorOptions,
} from '@nestjs/common';

export class CustomMaxFileSizeValidator extends MaxFileSizeValidator {
  constructor(options: MaxFileSizeValidatorOptions) {
    super(options);
  }

  buildErrorMessage(): string {
    return `The uploaded file is too large. Maximum allowed size is ${
      this.validationOptions.maxSize / (1024 * 1024)
    } MB.`;
  }
}
