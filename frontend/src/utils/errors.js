// Turns any Axios error into a friendly message + field errors. Never shows raw error objects.
export function parseApiError(error) {
  if (!error.response) {
    return { message: 'Cannot reach the server. Check your connection or try again later.', fields: {} };
  }
  const { status, data } = error.response;
  const fields = {};
  (data?.errors || []).forEach((e) => { if (e.field && !fields[e.field]) fields[e.field] = e.message; });

  const byStatus = {
    400: data?.message || 'Please check the form and try again.',
    401: data?.message || 'Invalid credentials.',
    403: 'You do not have access to this employee.',
    404: 'Employee not found.',
    409: data?.message || 'This already exists.',
    413: data?.message || 'The image is too large (max 2 MB).',
    429: 'Too many requests. Please wait a few minutes and try again.',
    500: 'Something went wrong on the server. Please try again.'
  };
  return { message: byStatus[status] || data?.message || 'Request failed.', fields };
}
