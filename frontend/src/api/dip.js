import api from './client';

export async function dipFundamentals(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await api.post('/dip/fundamentals', form);
  return data;
}

export async function dipEnhancement(file, operation, d0 = 40) {
  const form = new FormData();
  form.append('file', file);
  form.append('operation', operation);
  form.append('d0', String(d0));
  const { data } = await api.post('/dip/enhancement', form);
  return data;
}

export async function dipSegmentation(file, operation, params = {}) {
  const form = new FormData();
  form.append('file', file);
  form.append('operation', operation);
  if (params.threshold != null) form.append('threshold', String(params.threshold));
  if (params.canny_low != null) form.append('canny_low', String(params.canny_low));
  if (params.canny_high != null) form.append('canny_high', String(params.canny_high));
  const { data } = await api.post('/dip/segmentation', form);
  return data;
}

export async function dipMorphology(file, operation, kernelSize = 5) {
  const form = new FormData();
  form.append('file', file);
  form.append('operation', operation);
  form.append('kernel_size', String(kernelSize));
  const { data } = await api.post('/dip/morphology', form);
  return data;
}

export async function dipCompression(file, operation, quality = 75) {
  const form = new FormData();
  form.append('file', file);
  form.append('operation', operation);
  form.append('quality', String(quality));
  const { data } = await api.post('/dip/compression', form);
  return data;
}

export async function dipCatalog() {
  const { data } = await api.get('/dip/catalog');
  return data;
}
