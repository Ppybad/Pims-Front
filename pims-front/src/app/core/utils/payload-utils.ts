import { FormGroup } from '@angular/forms';

export function construirPayloadDesdeForm(form: FormGroup, bandera: string | number, extras?: Record<string, any>): any {
  const raw = form.getRawValue();
  const base = { ...raw, bnd: bandera };
  return extras ? { ...base, ...extras } : base;
}
