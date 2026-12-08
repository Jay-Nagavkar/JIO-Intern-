import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function trimmedMinLengthValidator(minLength: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const rawValue: unknown = control.value;
    if (typeof rawValue !== 'string') {
      return null;
    }

    const trimmedLength = rawValue.trim().length;
    if (trimmedLength === 0) {
      return { whitespaceOnly: true };
    }

    if (trimmedLength < minLength) {
      return {
        trimmedMinLength: {
          requiredLength: minLength,
          actualLength: trimmedLength
        }
      };
    }

    return null;
  };
}

export const highPriorityPolicyValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const priorityControl = group.get('priority');
  const hoursControl = group.get('estimateHours');
  const notesControl = group.get('acceptanceNotes');

  if (!priorityControl || !hoursControl || !notesControl) {
    return null;
  }

  const priority: unknown = priorityControl.value;
  const hours: unknown = hoursControl.value;
  const notes: unknown = notesControl.value;

  if (priority !== 'high') {
    return null;
  }

  const validHours = typeof hours === 'number' && hours >= 2;
  const validNotes = typeof notes === 'string' && notes.trim().length >= 15;

  if (!validHours || !validNotes) {
    return {
      highPriorityPolicy: {
        requiresMinHours: !validHours,
        requiresAcceptanceNotes: !validNotes
      }
    };
  }

  return null;
};