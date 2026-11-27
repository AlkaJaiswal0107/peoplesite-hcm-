// ============================================================
// Upload Service — Pure Frontend Local File Reader Utility
// ============================================================
// Converts selected files to local Data URLs in the browser
// without any backend or cloud upload API calls.
// ============================================================

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file, _folder = 'hcm/images') {
  const url = file ? await fileToBase64(file) : '';
  return {
    url,
    publicId: `local_img_${Date.now()}`,
    provider: 'local-ui',
  };
}

export async function uploadDocumentFile(file, _folder = 'hcm/documents') {
  const url = file ? await fileToBase64(file) : '';
  return {
    url,
    fileId: `local_doc_${Date.now()}`,
    provider: 'local-ui',
  };
}

export async function uploadFile(file, folder = 'hcm/uploads') {
  if (file?.type && file.type.startsWith('image/')) {
    return uploadImageFile(file, folder);
  }
  return uploadDocumentFile(file, folder);
}

export async function uploadBase64Image(base64DataUrl) {
  return {
    url: base64DataUrl,
    publicId: `local_img_${Date.now()}`,
    provider: 'local-ui',
  };
}

export async function uploadBase64Document(base64DataUrl) {
  return {
    url: base64DataUrl,
    fileId: `local_doc_${Date.now()}`,
    provider: 'local-ui',
  };
}

export const uploadAPI = {
  uploadImage: uploadImageFile,
  uploadImageFile,
  uploadDocument: uploadDocumentFile,
  uploadDocumentFile,
  uploadAuto: uploadFile,
  uploadFile,
};

export default uploadAPI;
