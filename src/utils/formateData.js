export function removeEmptyFields(obj) {
    const cleanedObj = {};
  
    for (const key in obj) {
      if (
        Object.prototype.hasOwnProperty.call(obj, key) &&
        obj[key] !== null &&
        obj[key] !== undefined &&
        obj[key] !== ''
      ) {
        if (typeof obj[key] === 'string') cleanedObj[key] = obj[key].trim();
        else cleanedObj[key] = obj[key];
      }
    }
  
    return cleanedObj;
  }
  
  export function convertToFormData(obj) {
    const formData = new FormData();
  
    Object.keys(obj).forEach((key) => {
      if (Array.isArray(obj[key])) {
        obj[key].forEach((value) => formData.append(key, value));
      } else if (obj[key] instanceof File) {
        formData.append(key, obj[key]);
      } else {
        formData.append(key, obj[key]);
      }
    });
  
    return formData;
  }
  
  export function formatToINR(number) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(number);
  }

  